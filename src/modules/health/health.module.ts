import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';

import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { DatabaseModule } from '../../database/database.module';
import { QueueModule } from '../../queue/queue.module';
import { WorkerModule } from '../worker/worker.module';
import { WebSocketModule } from '../websocket/websocket.module';

@Module({
  imports: [TerminusModule, HttpModule, DatabaseModule, QueueModule, WorkerModule, WebSocketModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
