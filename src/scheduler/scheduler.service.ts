import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

export interface SchedulerJobData {
  type: 'database_cleanup' | 'block_scan' | 'health_check' | 'backup' | 'report';
  scheduleId: string;
  data?: any;
  priority?: number;
}

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    @InjectQueue('scheduler-queue')
    private readonly schedulerQueue: Queue<SchedulerJobData>,
    @InjectQueue('cleanup-queue')
    private readonly cleanupQueue: Queue,
    @InjectQueue('scan-queue')
    private readonly scanQueue: Queue,
  ) {}

  // =================================
  // CRON SCHEDULES
  // =================================

  @Cron(CronExpression.EVERY_5_MINUTES)
  async scheduleBlockScan() {
    this.logger.log('🔄 Scheduling block scan job...');

    const job = await this.schedulerQueue.add(
      {
        type: 'block_scan',
        scheduleId: 'block_scan_5min',
        data: {
          interval: '5min',
          networks: ['bitcoin', 'ethereum'],
        },
        priority: 1,
      },
      {
        delay: 0,
        removeOnComplete: 10,
        removeOnFail: 5,
      },
    );

    this.logger.log(`✅ Block scan job scheduled: ${job.id}`);
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async scheduleDatabaseCleanup() {
    this.logger.log('🧹 Scheduling database cleanup job...');

    const job = await this.schedulerQueue.add(
      {
        type: 'database_cleanup',
        scheduleId: 'db_cleanup_10min',
        data: {
          interval: '10min',
          cleanupTypes: ['old_logs', 'temp_files', 'expired_sessions'],
        },
        priority: 2,
      },
      {
        delay: 0,
        removeOnComplete: 10,
        removeOnFail: 5,
      },
    );

    this.logger.log(`✅ Database cleanup job scheduled: ${job.id}`);
  }

  @Cron(CronExpression.EVERY_30_SECONDS)
  async scheduleHealthCheck() {
    this.logger.log('🏥 Scheduling health check job...');

    const job = await this.schedulerQueue.add(
      {
        type: 'health_check',
        scheduleId: 'health_check_30s',
        data: {
          interval: '30s',
          checks: ['database', 'redis', 'queues', 'disk_space'],
        },
        priority: 3,
      },
      {
        delay: 0,
        removeOnComplete: 20,
        removeOnFail: 10,
      },
    );

    this.logger.log(`✅ Health check job scheduled: ${job.id}`);
  }

  @Cron('0 0 2 * * *') // Every day at 2 AM
  async scheduleDailyBackup() {
    this.logger.log('💾 Scheduling daily backup job...');

    const job = await this.schedulerQueue.add(
      {
        type: 'backup',
        scheduleId: 'daily_backup_2am',
        data: {
          interval: 'daily',
          backupTypes: ['database', 'files', 'configs'],
          retention: 7, // days
        },
        priority: 1,
      },
      {
        delay: 0,
        removeOnComplete: 5,
        removeOnFail: 3,
      },
    );

    this.logger.log(`✅ Daily backup job scheduled: ${job.id}`);
  }

  @Cron('0 0 9 * * 1') // Every Monday at 9 AM
  async scheduleWeeklyReport() {
    this.logger.log('📊 Scheduling weekly report job...');

    const job = await this.schedulerQueue.add(
      {
        type: 'report',
        scheduleId: 'weekly_report_monday',
        data: {
          interval: 'weekly',
          reportTypes: ['performance', 'usage', 'errors', 'growth'],
        },
        priority: 2,
      },
      {
        delay: 0,
        removeOnComplete: 3,
        removeOnFail: 2,
      },
    );

    this.logger.log(`✅ Weekly report job scheduled: ${job.id}`);
  }

  // =================================
  // MANUAL SCHEDULING METHODS
  // =================================

  async scheduleCustomJob(jobData: SchedulerJobData, delay = 0) {
    this.logger.log(`📅 Scheduling custom job: ${jobData.type}`);

    const job = await this.schedulerQueue.add(jobData, {
      delay,
      removeOnComplete: 10,
      removeOnFail: 5,
    });

    this.logger.log(`✅ Custom job scheduled: ${job.id}`);
    return job;
  }

  async scheduleRecurringJob(jobData: SchedulerJobData, cronExpression: string, timezone = 'UTC') {
    this.logger.log(`🔄 Scheduling recurring job: ${jobData.type} with cron: ${cronExpression}`);

    // This would be implemented with a more advanced scheduler
    // For now, we'll add it to the queue with a delay
    const job = await this.schedulerQueue.add(jobData, {
      delay: 0,
      repeat: { cron: cronExpression, tz: timezone },
      removeOnComplete: 10,
      removeOnFail: 5,
    });

    this.logger.log(`✅ Recurring job scheduled: ${job.id}`);
    return job;
  }

  // =================================
  // SCHEDULER MANAGEMENT
  // =================================

  async getSchedulerStats() {
    const [schedulerStats, cleanupStats, scanStats] = await Promise.all([
      this.schedulerQueue.getJobCounts(),
      this.cleanupQueue.getJobCounts(),
      this.scanQueue.getJobCounts(),
    ]);

    return {
      scheduler: schedulerStats,
      cleanup: cleanupStats,
      scan: scanStats,
      total: {
        waiting: schedulerStats.waiting + cleanupStats.waiting + scanStats.waiting,
        active: schedulerStats.active + cleanupStats.active + scanStats.active,
        completed: schedulerStats.completed + cleanupStats.completed + scanStats.completed,
        failed: schedulerStats.failed + cleanupStats.failed + scanStats.failed,
      },
    };
  }

  async pauseScheduler() {
    await this.schedulerQueue.pause();
    this.logger.log('⏸️ Scheduler paused');
  }

  async resumeScheduler() {
    await this.schedulerQueue.resume();
    this.logger.log('▶️ Scheduler resumed');
  }

  async clearScheduler() {
    await this.schedulerQueue.obliterate();
    this.logger.log('🗑️ Scheduler cleared');
  }
}
