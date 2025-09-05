import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { SchedulerService } from './scheduler.service';
import { BlockScannerService } from './services/block-scanner.service';
import { HealthCheckService } from './services/health-check.service';
import { DatabaseCleanupService } from './services/database-cleanup.service';
import { DatabaseModule } from '../database/database.module';
import { QueueModule } from '../queue/queue.module';
@Module({
  imports: [
    ScheduleModule.forRoot(),
    DatabaseModule,
    QueueModule,
    // Register scheduler queues
    BullModule.registerQueue(
      {
        name: 'scheduler-queue',
      },
      {
        name: 'cleanup-queue',
      },
      {
        name: 'scan-queue',
      },
    ),
  ],
  providers: [SchedulerService, DatabaseCleanupService, BlockScannerService, HealthCheckService],
  exports: [SchedulerService],
})
export class SchedulerModule {}
