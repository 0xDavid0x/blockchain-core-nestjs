import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectConnection } from '@nestjs/typeorm';
import { Connection } from 'typeorm';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

import { User } from '../../database/entities/user.entity';
import { Transaction } from '../../database/entities/transaction.entity';
import { WorkerService } from '../worker/worker.service';
import { WebSocketService } from '../websocket/websocket.service';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(
    @InjectConnection()
    private readonly connection: Connection,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    @InjectQueue('blockchain-queue')
    private readonly blockchainQueue: Queue,
    @InjectQueue('notification-queue')
    private readonly notificationQueue: Queue,
    private readonly workerService: WorkerService,
    private readonly webSocketService: WebSocketService,
  ) {}

  async checkDatabase() {
    try {
      // Test database connection
      await this.connection.query('SELECT 1');

      // Get basic stats
      const [userCount, transactionCount] = await Promise.all([
        this.userRepository.count(),
        this.transactionRepository.count(),
      ]);

      return {
        status: 'up',
        details: {
          connection: 'connected',
          users: userCount,
          transactions: transactionCount,
        },
      };
    } catch (error) {
      this.logger.error('Database health check failed:', error);
      return {
        status: 'down',
        details: {
          connection: 'disconnected',
          error: error.message,
        },
      };
    }
  }

  async checkRedis() {
    // Redis check disabled for demo
    return {
      status: 'up',
      details: {
        connection: 'disabled',
      },
    };
  }

  async checkQueues() {
    try {
      const [blockchainStats, notificationStats] = await Promise.all([
        this.blockchainQueue.getJobCounts(),
        this.notificationQueue.getJobCounts(),
      ]);

      return {
        status: 'up',
        details: {
          blockchainQueue: {
            waiting: blockchainStats.waiting,
            active: blockchainStats.active,
            completed: blockchainStats.completed,
            failed: blockchainStats.failed,
          },
          notificationQueue: {
            waiting: notificationStats.waiting,
            active: notificationStats.active,
            completed: notificationStats.completed,
            failed: notificationStats.failed,
          },
        },
      };
    } catch (error) {
      this.logger.error('Queue health check failed:', error);
      return {
        status: 'down',
        details: {
          error: error.message,
        },
      };
    }
  }

  async checkWebSocket() {
    try {
      const stats = await this.webSocketService.getConnectedClientsInfo();
      return {
        status: 'up',
        details: {
          connectedClients: stats.connectedClients,
          connectedUsers: stats.connectedUsers.length,
        },
      };
    } catch (error) {
      this.logger.error('WebSocket health check failed:', error);
      return {
        status: 'down',
        details: {
          error: error.message,
        },
      };
    }
  }

  async getSystemInfo() {
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();

    return {
      node: {
        version: process.version,
        platform: process.platform,
        arch: process.arch,
        uptime: Math.floor(uptime),
        uptimeFormatted: this.formatUptime(uptime),
      },
      memory: {
        rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
        heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
        heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
        external: Math.round(memoryUsage.external / 1024 / 1024), // MB
      },
      environment: {
        nodeEnv: process.env.NODE_ENV || 'development',
        pid: process.pid,
      },
    };
  }

  async getDetailedHealth() {
    const [database, redis, queues, websocket, systemInfo] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkQueues(),
      this.checkWebSocket(),
      this.getSystemInfo(),
    ]);

    const overallStatus = [database, redis, queues, websocket].every(
      (check) => check.status === 'up',
    )
      ? 'up'
      : 'down';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      checks: {
        database,
        redis,
        queues,
        websocket,
      },
      system: systemInfo,
    };
  }

  private formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    return `${days}d ${hours}h ${minutes}m ${secs}s`;
  }
}
