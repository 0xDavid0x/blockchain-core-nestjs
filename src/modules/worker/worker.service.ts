import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { ConfigService } from '@nestjs/config';

export interface BlockchainJobData {
  type: 'sync_blocks' | 'sync_transactions' | 'process_block' | 'process_transaction';
  network: string;
  data?: any;
  priority?: number;
}

export interface NotificationJobData {
  type: 'email' | 'websocket' | 'push';
  userId?: string;
  room?: string;
  event: string;
  data: any;
}

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);

  constructor(
    @InjectQueue('blockchain-queue')
    private readonly blockchainQueue: Queue<BlockchainJobData>,
    @InjectQueue('notification-queue')
    private readonly notificationQueue: Queue<NotificationJobData>,
    private readonly configService: ConfigService,
  ) {}

  // Blockchain Jobs
  async addBlockchainJob(jobData: BlockchainJobData, options?: any) {
    try {
      const job = await this.blockchainQueue.add(jobData, {
        priority: jobData.priority || 0,
        delay: options?.delay || 0,
        ...options,
      });

      this.logger.log(`Added blockchain job: ${jobData.type} for network: ${jobData.network}, Job ID: ${job.id}`);
      return job;
    } catch (error) {
      this.logger.error(`Error adding blockchain job:`, error);
      throw error;
    }
  }

  async addSyncBlocksJob(network: string, fromHeight?: number, toHeight?: number) {
    return this.addBlockchainJob({
      type: 'sync_blocks',
      network,
      data: { fromHeight, toHeight },
      priority: 10,
    });
  }

  async addSyncTransactionsJob(network: string, blockHash?: string) {
    return this.addBlockchainJob({
      type: 'sync_transactions',
      network,
      data: { blockHash },
      priority: 8,
    });
  }

  async addProcessBlockJob(network: string, blockData: any) {
    return this.addBlockchainJob({
      type: 'process_block',
      network,
      data: blockData,
      priority: 9,
    });
  }

  async addProcessTransactionJob(network: string, transactionData: any) {
    return this.addBlockchainJob({
      type: 'process_transaction',
      network,
      data: transactionData,
      priority: 7,
    });
  }

  // Notification Jobs
  async addNotificationJob(jobData: NotificationJobData, options?: any) {
    try {
      const job = await this.notificationQueue.add(jobData, {
        delay: options?.delay || 0,
        ...options,
      });

      this.logger.log(`Added notification job: ${jobData.type} for event: ${jobData.event}, Job ID: ${job.id}`);
      return job;
    } catch (error) {
      this.logger.error(`Error adding notification job:`, error);
      throw error;
    }
  }

  async addWebSocketNotification(room: string, event: string, data: any) {
    return this.addNotificationJob({
      type: 'websocket',
      room,
      event,
      data,
    });
  }

  async addUserNotification(userId: string, event: string, data: any) {
    return this.addNotificationJob({
      type: 'websocket',
      userId,
      event,
      data,
    });
  }

  // Queue Management
  async getBlockchainQueueStats() {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.blockchainQueue.getWaiting(),
      this.blockchainQueue.getActive(),
      this.blockchainQueue.getCompleted(),
      this.blockchainQueue.getFailed(),
      this.blockchainQueue.getDelayed(),
    ]);

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
    };
  }

  async getNotificationQueueStats() {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.notificationQueue.getWaiting(),
      this.notificationQueue.getActive(),
      this.notificationQueue.getCompleted(),
      this.notificationQueue.getFailed(),
      this.notificationQueue.getDelayed(),
    ]);

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      delayed: delayed.length,
    };
  }

  async clearBlockchainQueue() {
    await this.blockchainQueue.empty();
    this.logger.log('Blockchain queue cleared');
  }

  async clearNotificationQueue() {
    await this.notificationQueue.empty();
    this.logger.log('Notification queue cleared');
  }

  async pauseBlockchainQueue() {
    await this.blockchainQueue.pause();
    this.logger.log('Blockchain queue paused');
  }

  async resumeBlockchainQueue() {
    await this.blockchainQueue.resume();
    this.logger.log('Blockchain queue resumed');
  }

  async pauseNotificationQueue() {
    await this.notificationQueue.pause();
    this.logger.log('Notification queue paused');
  }

  async resumeNotificationQueue() {
    await this.notificationQueue.resume();
    this.logger.log('Notification queue resumed');
  }
}
