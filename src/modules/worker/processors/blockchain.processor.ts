import { Processor, Process } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Transaction } from '../../../database/entities/transaction.entity';
import { WebSocketService } from '../../websocket/websocket.service';
import { BlockchainJobData, NotificationJobData } from '../worker.service';

@Processor('blockchain-queue')
export class BlockchainProcessor {
  private readonly logger = new Logger(BlockchainProcessor.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly webSocketService: WebSocketService,
  ) {}

  @Process('sync_transactions')
  async handleSyncTransactions(job: Job<BlockchainJobData>) {
    const { network, data } = job.data;
    this.logger.log(`Processing sync_transactions job for network: ${network}`);

    try {
      const transactions = await this.fetchTransactionsFromAPI(network, data?.blockHash);

      for (const transactionData of transactions) {
        await this.processTransactionData(network, transactionData);
      }

      this.logger.log(
        `Successfully synced ${transactions.length} transactions for network: ${network}`,
      );
      return { success: true, transactionsProcessed: transactions.length };
    } catch (error) {
      this.logger.error(`Error syncing transactions for network ${network}:`, error);
      throw error;
    }
  }

  @Process('process_transaction')
  async handleProcessTransaction(job: Job<BlockchainJobData>) {
    const { network, data } = job.data;
    this.logger.log(`Processing transaction for network: ${network}, hash: ${data.hash}`);

    try {
      await this.processTransactionData(network, data);
      this.logger.log(`Successfully processed transaction: ${data.hash}`);
      return { success: true, transactionHash: data.hash };
    } catch (error) {
      this.logger.error(`Error processing transaction ${data.hash}:`, error);
      throw error;
    }
  }

  private async processTransactionData(network: string, transactionData: any) {
    try {
      // Check if transaction already exists
      const existingTransaction = await this.transactionRepository.findOne({
        where: { hash: transactionData.hash, network },
      });

      if (existingTransaction) {
        this.logger.log(`Transaction ${transactionData.hash} already exists, skipping`);
        return;
      }

      // Create new transaction
      const transaction = this.transactionRepository.create({
        network,
        hash: transactionData.hash,
        blockHeight: transactionData.blockHeight,
        index: transactionData.index,
        version: transactionData.version,
        lockTime: transactionData.lockTime,
        size: transactionData.size,
        weight: transactionData.weight,
        fee: transactionData.fee,
        value: transactionData.value,
        inputCount: transactionData.inputs?.length || 0,
        outputCount: transactionData.outputs?.length || 0,
        timestamp: new Date(transactionData.timestamp * 1000),
        confirmations: transactionData.confirmations || 0,
        status: 'confirmed',
      });

      const savedTransaction = await this.transactionRepository.save(transaction);

      // Broadcast new transaction via WebSocket
      await this.webSocketService.broadcastNewTransaction(savedTransaction);

      this.logger.log(`Processed transaction: ${savedTransaction.hash}`);
      return savedTransaction;
    } catch (error) {
      this.logger.error(`Error processing transaction data:`, error);
      throw error;
    }
  }

  // Mock API methods for demonstration
  private async fetchTransactionsFromAPI(network: string, blockHash?: string) {
    // This would normally call a real blockchain API
    this.logger.log(`Fetching transactions from API for network: ${network}`);

    // Return mock data
    return [
      {
        hash: `mock-tx-${Date.now()}-1`,
        blockHeight: 12345,
        index: 0,
        version: 1,
        lockTime: 0,
        size: 250,
        weight: 1000,
        fee: 1000,
        value: 50000,
        inputs: [],
        outputs: [],
        timestamp: Math.floor(Date.now() / 1000),
        confirmations: 6,
      },
    ];
  }
}
