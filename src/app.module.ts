import { Module } from '@nestjs/common';
import { ConfigModule as AppConfigModule } from './config/config.module';
import { CoreModule } from './core/core.module';
import { DatabaseModule } from './database/database.module';
import { QueueModule } from './queue/queue.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { WebSocketModule } from './modules/websocket/websocket.module';
import { WorkerModule } from './modules/worker/worker.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    AppConfigModule,
    CoreModule,
    DatabaseModule,
    QueueModule,
    AuthModule,
    UsersModule,
    TransactionsModule,
    WebSocketModule,
    WorkerModule,
    SchedulerModule,
    HealthModule,
  ],
})
export class AppModule {}
