import { Controller, Get } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Get overall health status' })
  @ApiResponse({ status: 200, description: 'Health status retrieved successfully' })
  async getHealth() {
    return this.healthService.getDetailedHealth();
  }

  @Get('database')
  @ApiOperation({ summary: 'Check database health' })
  @ApiResponse({ status: 200, description: 'Database health check completed' })
  async checkDatabase() {
    return this.healthService.checkDatabase();
  }

  @Get('redis')
  @ApiOperation({ summary: 'Check Redis health' })
  @ApiResponse({ status: 200, description: 'Redis health check completed' })
  async checkRedis() {
    return this.healthService.checkRedis();
  }

  @Get('queues')
  @ApiOperation({ summary: 'Check queue health' })
  @ApiResponse({ status: 200, description: 'Queue health check completed' })
  async checkQueues() {
    return this.healthService.checkQueues();
  }

  @Get('websocket')
  @ApiOperation({ summary: 'Check WebSocket health' })
  @ApiResponse({ status: 200, description: 'WebSocket health check completed' })
  async checkWebSocket() {
    return this.healthService.checkWebSocket();
  }

  @Get('system')
  @ApiOperation({ summary: 'Get system information' })
  @ApiResponse({ status: 200, description: 'System information retrieved successfully' })
  async getSystemInfo() {
    return this.healthService.getSystemInfo();
  }
}
