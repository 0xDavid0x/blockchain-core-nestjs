import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue, Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { Transaction } from '../../database/entities/transaction.entity';

export interface BlockScanJobData {
  networks: string[];
  fromHeight?: number;
  toHeight?: number;
  batchSize?: number;
}

@Injectable()
@Processor('scan-queue')
export class BlockScannerService {
  private readonly logger = new Logger(BlockScannerService.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @InjectQueue('blockchain-queue')
    private readonly blockchainQueue: any,
  ) {}

  @Process('block_scan')
  async handleBlockScan(job: Job<BlockScanJobData>) {
    const { networks, fromHeight, toHeight, batchSize = 10 } = job.data;

    this.logger.log(`🔍 Starting block scan for networks: ${networks.join(', ')}`);

    try {
      for (const network of networks) {
        await this.scanNetwork(network, fromHeight, toHeight, batchSize);
      }

      this.logger.log(`✅ Block scan completed for all networks`);
      return { success: true, networksScanned: networks.length };
    } catch (error) {
      this.logger.error(`❌ Block scan failed:`, error);
      throw error;
    }
  }

  private async scanNetwork(
    network: string,
    fromHeight?: number,
    toHeight?: number,
    batchSize = 10,
  ) {
    this.logger.log(`🔍 Scanning ${network} network...`);

    // Get latest scanned height from database
    const latestTransaction = await this.transactionRepository.findOne({
      where: { network },
      order: { blockHeight: 'DESC' },
    });

    const startHeight = fromHeight || (latestTransaction?.blockHeight || 0) + 1;
    const endHeight = toHeight || startHeight + batchSize - 1;

    this.logger.log(`📊 Scanning blocks ${startHeight} to ${endHeight} on ${network}`);

    // Simulate blockchain API calls
    const blocks = await this.fetchBlocksFromAPI(network, startHeight, endHeight);

    for (const block of blocks) {
      // Add block processing job to worker queue
      await this.blockchainQueue.add('sync_transactions', {
        network,
        data: {
          blockHash: block.hash,
          blockHeight: block.height,
          transactions: block.transactions,
        },
        priority: 1,
      });
    }

    this.logger.log(`✅ Added ${blocks.length} blocks to processing queue for ${network}`);
  }

  private async fetchBlocksFromAPI(network: string, fromHeight: number, toHeight: number) {
    // Mock implementation - replace with real blockchain API calls
    this.logger.log(`🌐 Fetching blocks from ${network} API (${fromHeight}-${toHeight})`);

    const blocks = [];
    for (let height = fromHeight; height <= toHeight; height++) {
      blocks.push({
        hash: `mock-block-${network}-${height}`,
        height,
        timestamp: Date.now(),
        transactions: [
          {
            hash: `mock-tx-${network}-${height}-1`,
            blockHeight: height,
            value: Math.random() * 1000000,
          },
        ],
      });
    }

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return blocks;
  }

  // Manual scan methods
  async scanSpecificBlock(network: string, blockHash: string) {
    this.logger.log(`🔍 Scanning specific block: ${blockHash} on ${network}`);

    const block = await this.fetchBlockFromAPI(network, blockHash);

    await this.blockchainQueue.add('sync_transactions', {
      network,
      data: {
        blockHash: block.hash,
        blockHeight: block.height,
        transactions: block.transactions,
      },
      priority: 1,
    });

    return block;
  }

  private async fetchBlockFromAPI(network: string, blockHash: string) {
    // Mock implementation
    this.logger.log(`🌐 Fetching block ${blockHash} from ${network} API`);

    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      hash: blockHash,
      height: Math.floor(Math.random() * 1000000),
      timestamp: Date.now(),
      transactions: [
        {
          hash: `mock-tx-${blockHash}-1`,
          blockHeight: Math.floor(Math.random() * 1000000),
          value: Math.random() * 1000000,
        },
      ],
    };
  }

  async getScanStats(network?: string) {
    const whereCondition = network ? { network } : {};

    const [total, latest] = await Promise.all([
      this.transactionRepository.count({ where: whereCondition }),
      this.transactionRepository.findOne({
        where: whereCondition,
        order: { blockHeight: 'DESC' },
      }),
    ]);

    return {
      network: network || 'all',
      totalTransactions: total,
      latestBlockHeight: latest?.blockHeight || 0,
      lastScanTime: latest?.timestamp || null,
    };
  }
}
