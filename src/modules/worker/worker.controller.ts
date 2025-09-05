import { Controller, Post, Body, Get } from '@nestjs/common';
import { WorkerService, BlockchainJobData, NotificationJobData } from './worker.service';

@Controller('worker')
export class WorkerController {
  constructor(private readonly workerService: WorkerService) {}

  @Post('test/blockchain-job')
  async addTestBlockchainJob(@Body() jobData: BlockchainJobData) {
    const job = await this.workerService.addBlockchainJob(jobData);
    return {
      message: 'Blockchain job added successfully',
      jobId: job.id,
      jobData,
    };
  }

  @Post('test/notification-job')
  async addTestNotificationJob(@Body() jobData: NotificationJobData) {
    const job = await this.workerService.addNotificationJob(jobData);
    return {
      message: 'Notification job added successfully',
      jobId: job.id,
      jobData,
    };
  }

  @Get('stats')
  async getQueueStats() {
    const blockchainStats = await this.workerService.getBlockchainQueueStats();
    const notificationStats = await this.workerService.getNotificationQueueStats();

    return {
      blockchainQueue: blockchainStats,
      notificationQueue: notificationStats,
    };
  }
}
