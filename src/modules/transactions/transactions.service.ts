import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';

import { Transaction } from '../../database/entities/transaction.entity';
import { WorkerService } from '../worker/worker.service';

export interface TransactionQueryOptions {
  network?: string;
  status?: string;
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    private readonly workerService: WorkerService,
  ) {}

  async findAll(options: TransactionQueryOptions = {}) {
    const {
      network,
      status,
      limit = 20,
      offset = 0,
      sortBy = 'timestamp',
      sortOrder = 'DESC',
    } = options;

    const queryBuilder = this.transactionRepository.createQueryBuilder('transaction');

    if (network) {
      queryBuilder.andWhere('transaction.network = :network', { network });
    }

    if (status) {
      queryBuilder.andWhere('transaction.status = :status', { status });
    }

    queryBuilder.orderBy(`transaction.${sortBy}`, sortOrder).limit(limit).offset(offset);

    const [transactions, total] = await queryBuilder.getManyAndCount();

    return {
      transactions,
      total,
      limit,
      offset,
    };
  }

  async findOne(id: string) {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with ID ${id} not found`);
    }

    return transaction;
  }

  async findByHash(hash: string, network?: string) {
    const whereCondition: any = { hash };
    if (network) {
      whereCondition.network = network;
    }

    const transaction = await this.transactionRepository.findOne({
      where: whereCondition,
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with hash ${hash} not found`);
    }

    return transaction;
  }

  async create(transactionData: Partial<Transaction>) {
    const transaction = this.transactionRepository.create(transactionData);
    return await this.transactionRepository.save(transaction);
  }

  async update(id: string, updateData: Partial<Transaction>) {
    const transaction = await this.findOne(id);
    Object.assign(transaction, updateData);
    return await this.transactionRepository.save(transaction);
  }

  async remove(id: string) {
    const transaction = await this.findOne(id);
    await this.transactionRepository.remove(transaction);
    return { message: 'Transaction deleted successfully' };
  }

  async getStats(network?: string) {
    const queryBuilder = this.transactionRepository.createQueryBuilder('transaction');

    if (network) {
      queryBuilder.andWhere('transaction.network = :network', { network });
    }

    const [total, confirmed, pending] = await Promise.all([
      queryBuilder.getCount(),
      queryBuilder
        .clone()
        .andWhere('transaction.status = :status', { status: 'confirmed' })
        .getCount(),
      queryBuilder
        .clone()
        .andWhere('transaction.status = :status', { status: 'pending' })
        .getCount(),
    ]);

    return {
      total,
      confirmed,
      pending,
      network: network || 'all',
    };
  }

  async processTransaction(transactionData: any) {
    // Add job to queue for processing
    const job = await this.workerService.addBlockchainJob({
      type: 'process_transaction',
      network: transactionData.network,
      data: transactionData,
    });

    this.logger.log(`Added transaction processing job: ${job.id}`);
    return job;
  }
}
