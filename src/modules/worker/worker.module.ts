import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';

import { WorkerService } from './worker.service';
import { WorkerController } from './worker.controller';
import { BlockchainProcessor } from './processors/blockchain.processor';
import { DatabaseModule } from '../../database/database.module';
import { WebSocketModule } from '../websocket/websocket.module';
import { QueueModule } from '../../queue/queue.module';

@Module({
  imports: [
    DatabaseModule,
    WebSocketModule,
    QueueModule,
    // Register specific queues for this module
    BullModule.registerQueue(
      {
        name: 'blockchain-queue',
      },
      {
        name: 'notification-queue',
      },
    ),
  ],
  controllers: [WorkerController],
  providers: [WorkerService, BlockchainProcessor],
  exports: [WorkerService],
})
export class WorkerModule {}
