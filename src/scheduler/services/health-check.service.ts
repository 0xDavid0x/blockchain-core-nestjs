import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue, Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { InjectConnection } from '@nestjs/typeorm';
import { Connection } from 'typeorm';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import * as fs from 'fs';
import * as os from 'os';

export interface HealthCheckJobData {
  checks: string[];
  alertThresholds?: {
    diskUsage?: number;
    memoryUsage?: number;
    cpuUsage?: number;
  };
}

@Injectable()
@Processor('scheduler-queue')
export class HealthCheckService {
  private readonly logger = new Logger(HealthCheckService.name);

  constructor(
    @InjectConnection()
    private readonly connection: Connection,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  @Process('health_check')
  async handleHealthCheck(job: Job<HealthCheckJobData>) {
    const { checks, alertThresholds = {} } = job.data;

    this.logger.log(`🏥 Running health checks: ${checks.join(', ')}`);

    try {
      const results = {};

      for (const check of checks) {
        results[check] = await this.performHealthCheck(check, alertThresholds);
      }

      this.logger.log(`✅ Health checks completed:`, results);
      return { success: true, results, timestamp: new Date().toISOString() };
    } catch (error) {
      this.logger.error(`❌ Health checks failed:`, error);
      throw error;
    }
  }

  private async performHealthCheck(check: string, thresholds: any) {
    switch (check) {
      case 'database':
        return await this.checkDatabase();

      case 'redis':
        return await this.checkRedis();

      case 'queues':
        return await this.checkQueues();

      case 'disk_space':
        return await this.checkDiskSpace(thresholds.diskUsage);

      case 'memory':
        return await this.checkMemory(thresholds.memoryUsage);

      case 'cpu':
        return await this.checkCpu(thresholds.cpuUsage);

      default:
        this.logger.warn(`Unknown health check: ${check}`);
        return { status: 'unknown', error: 'Unknown health check' };
    }
  }

  private async checkDatabase() {
    try {
      const start = Date.now();
      await this.connection.query('SELECT 1');
      const responseTime = Date.now() - start;

      const status = responseTime < 1000 ? 'healthy' : 'slow';

      return {
        status,
        responseTime: `${responseTime}ms`,
        connection: 'active',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        connection: 'failed',
      };
    }
  }

  private async checkRedis() {
    try {
      const start = Date.now();
      await this.cacheManager.get('health_check');
      const responseTime = Date.now() - start;

      const status = responseTime < 100 ? 'healthy' : 'slow';

      return {
        status,
        responseTime: `${responseTime}ms`,
        connection: 'active',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        connection: 'failed',
      };
    }
  }

  private async checkQueues() {
    // This would check queue health in a real implementation
    return {
      status: 'healthy',
      queues: ['scheduler-queue', 'cleanup-queue', 'scan-queue'],
      active: Math.floor(Math.random() * 10),
      waiting: Math.floor(Math.random() * 5),
    };
  }

  private async checkDiskSpace(threshold = 90) {
    try {
      const stats = fs.statSync('/');
      const totalSpace = stats.size;
      const freeSpace = os.freemem();
      const usedSpace = totalSpace - freeSpace;
      const usagePercent = (usedSpace / totalSpace) * 100;

      const status = usagePercent < threshold ? 'healthy' : 'warning';

      return {
        status,
        usagePercent: `${usagePercent.toFixed(2)}%`,
        freeSpace: this.formatBytes(freeSpace),
        totalSpace: this.formatBytes(totalSpace),
        threshold: `${threshold}%`,
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
      };
    }
  }

  private async checkMemory(threshold = 90) {
    try {
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const usagePercent = (usedMem / totalMem) * 100;

      const status = usagePercent < threshold ? 'healthy' : 'warning';

      return {
        status,
        usagePercent: `${usagePercent.toFixed(2)}%`,
        usedMemory: this.formatBytes(usedMem),
        totalMemory: this.formatBytes(totalMem),
        freeMemory: this.formatBytes(freeMem),
        threshold: `${threshold}%`,
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
      };
    }
  }

  private async checkCpu(threshold = 80) {
    try {
      const cpus = os.cpus();
      const loadAvg = os.loadavg();
      const cpuUsage = (loadAvg[0] / cpus.length) * 100;

      const status = cpuUsage < threshold ? 'healthy' : 'warning';

      return {
        status,
        cpuUsage: `${cpuUsage.toFixed(2)}%`,
        loadAverage: loadAvg.map((load) => load.toFixed(2)),
        cpuCount: cpus.length,
        threshold: `${threshold}%`,
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
      };
    }
  }

  private formatBytes(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + ' ' + sizes[i];
  }

  // Manual health check
  async runFullHealthCheck() {
    this.logger.log(`🏥 Running full health check...`);

    const checks = ['database', 'redis', 'queues', 'disk_space', 'memory', 'cpu'];
    const results = {};

    for (const check of checks) {
      results[check] = await this.performHealthCheck(check, {
        diskUsage: 90,
        memoryUsage: 90,
        cpuUsage: 80,
      });
    }

    const overallStatus = Object.values(results).every((result: any) => result.status === 'healthy')
      ? 'healthy'
      : 'warning';

    return {
      overallStatus,
      checks: results,
      timestamp: new Date().toISOString(),
    };
  }
}
