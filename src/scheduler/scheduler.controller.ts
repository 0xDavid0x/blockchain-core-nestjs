import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { SchedulerService, SchedulerJobData } from './scheduler.service';
import { BlockScannerService } from './services/block-scanner.service';
import { DatabaseCleanupService } from './services/database-cleanup.service';
import { HealthCheckService } from './services/health-check.service';

@ApiTags('scheduler')
@Controller('scheduler')
// @UseGuards(JwtAuthGuard)
export class SchedulerController {
  constructor(
    private readonly schedulerService: SchedulerService,
    private readonly blockScannerService: BlockScannerService,
    private readonly databaseCleanupService: DatabaseCleanupService,
    private readonly healthCheckService: HealthCheckService,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get scheduler statistics' })
  @ApiResponse({ status: 200, description: 'Scheduler statistics' })
  async getStats() {
    return this.schedulerService.getSchedulerStats();
  }

  @Get('status')
  @ApiOperation({ summary: 'Get scheduler status' })
  @ApiResponse({ status: 200, description: 'Scheduler status' })
  async getStatus() {
    const stats = await this.schedulerService.getSchedulerStats();
    return {
      status: 'running',
      stats,
      timestamp: new Date().toISOString(),
    };
  }

  @Post('pause')
  @ApiOperation({ summary: 'Pause scheduler' })
  @ApiResponse({ status: 200, description: 'Scheduler paused' })
  async pauseScheduler() {
    await this.schedulerService.pauseScheduler();
    return { message: 'Scheduler paused successfully' };
  }

  @Post('resume')
  @ApiOperation({ summary: 'Resume scheduler' })
  @ApiResponse({ status: 200, description: 'Scheduler resumed' })
  async resumeScheduler() {
    await this.schedulerService.resumeScheduler();
    return { message: 'Scheduler resumed successfully' };
  }

  @Post('clear')
  @ApiOperation({ summary: 'Clear scheduler queue' })
  @ApiResponse({ status: 200, description: 'Scheduler queue cleared' })
  async clearScheduler() {
    await this.schedulerService.clearScheduler();
    return { message: 'Scheduler queue cleared successfully' };
  }

  @Post('job')
  @ApiOperation({ summary: 'Schedule custom job' })
  @ApiResponse({ status: 201, description: 'Job scheduled successfully' })
  async scheduleJob(@Body() jobData: SchedulerJobData) {
    const job = await this.schedulerService.scheduleCustomJob(jobData);
    return {
      message: 'Job scheduled successfully',
      jobId: job.id,
      jobData,
    };
  }

  @Post('recurring')
  @ApiOperation({ summary: 'Schedule recurring job' })
  @ApiResponse({ status: 201, description: 'Recurring job scheduled successfully' })
  async scheduleRecurringJob(
    @Body() jobData: SchedulerJobData,
    @Query('cron') cronExpression: string,
    @Query('timezone') timezone = 'UTC',
  ) {
    const job = await this.schedulerService.scheduleRecurringJob(jobData, cronExpression, timezone);
    return {
      message: 'Recurring job scheduled successfully',
      jobId: job.id,
      cronExpression,
      timezone,
    };
  }

  // Block Scanner endpoints
  @Get('scan/stats')
  @ApiOperation({ summary: 'Get block scan statistics' })
  @ApiQuery({ name: 'network', required: false, description: 'Blockchain network' })
  async getScanStats(@Query('network') network?: string) {
    return this.blockScannerService.getScanStats(network);
  }

  @Post('scan/block')
  @ApiOperation({ summary: 'Scan specific block' })
  @ApiResponse({ status: 200, description: 'Block scan initiated' })
  async scanBlock(@Body() data: { network: string; blockHash: string }) {
    const result = await this.blockScannerService.scanSpecificBlock(data.network, data.blockHash);
    return {
      message: 'Block scan initiated',
      block: result,
    };
  }

  // Database Cleanup endpoints
  @Get('cleanup/stats')
  @ApiOperation({ summary: 'Get cleanup statistics' })
  @ApiResponse({ status: 200, description: 'Cleanup statistics' })
  async getCleanupStats() {
    return this.databaseCleanupService.getCleanupStats();
  }

  @Post('cleanup/run')
  @ApiOperation({ summary: 'Run manual cleanup' })
  @ApiResponse({ status: 200, description: 'Cleanup initiated' })
  async runCleanup(@Body() data: { cleanupType: string; retentionDays?: number }) {
    const result = await this.databaseCleanupService.cleanupSpecificType(
      data.cleanupType,
      data.retentionDays,
    );
    return {
      message: 'Cleanup completed',
      result,
    };
  }

  // Health Check endpoints
  @Get('health/full')
  @ApiOperation({ summary: 'Run full health check' })
  @ApiResponse({ status: 200, description: 'Health check results' })
  async runFullHealthCheck() {
    return this.healthCheckService.runFullHealthCheck();
  }

  @Get('health/quick')
  @ApiOperation({ summary: 'Run quick health check' })
  @ApiResponse({ status: 200, description: 'Quick health check results' })
  async runQuickHealthCheck() {
    const results = {};
    const checks = ['database', 'redis', 'disk_space'];

    for (const check of checks) {
      results[check] = await (this.healthCheckService as any).performHealthCheck(check, {});
    }

    return {
      status: 'completed',
      checks: results,
      timestamp: new Date().toISOString(),
    };
  }
}
