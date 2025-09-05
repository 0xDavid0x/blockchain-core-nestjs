import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { TransactionsService } from './transactions.service';
import { TransactionQueryOptions } from './transactions.service';

@ApiTags('transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transactions' })
  @ApiResponse({ status: 200, description: 'List of transactions' })
  async findAll(@Query() options: TransactionQueryOptions) {
    return this.transactionsService.findAll(options);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get transaction statistics' })
  @ApiQuery({ name: 'network', required: false, description: 'Blockchain network' })
  async getStats(@Query('network') network?: string) {
    return this.transactionsService.getStats(network);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search transactions' })
  @ApiQuery({ name: 'query', description: 'Search query' })
  @ApiQuery({ name: 'network', required: false, description: 'Blockchain network' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of results' })
  async searchTransactions(
    @Query('query') query: string,
    @Query('network') network?: string,
    @Query('limit') limit?: number,
  ) {
    // Simple search implementation
    return this.transactionsService.findAll({
      network,
      limit: limit || 20,
    });
  }

  @Get('sync')
  @ApiOperation({ summary: 'Sync transactions from blockchain' })
  @ApiQuery({ name: 'network', description: 'Blockchain network' })
  @ApiQuery({ name: 'blockHash', required: false, description: 'Block hash to sync from' })
  async syncTransactions(
    @Query('network') network: string,
    @Query('blockHash') blockHash?: string,
  ) {
    // Add sync job to queue
    const job = await this.transactionsService.processTransaction({
      network,
      blockHash,
    });
    return {
      message: 'Transaction sync job added to queue',
      jobId: job.id,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  async findOne(@Param('id') id: string) {
    return this.transactionsService.findOne(id);
  }

  @Get('hash/:hash')
  @ApiOperation({ summary: 'Get transaction by hash' })
  @ApiParam({ name: 'hash', description: 'Transaction hash' })
  @ApiQuery({ name: 'network', required: false, description: 'Blockchain network' })
  async findByHash(@Param('hash') hash: string, @Query('network') network?: string) {
    return this.transactionsService.findByHash(hash, network);
  }

  @Post()
  @ApiOperation({ summary: 'Create new transaction' })
  @ApiResponse({ status: 201, description: 'Transaction created' })
  async create(@Body() transactionData: any) {
    return this.transactionsService.create(transactionData);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update transaction' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  async update(@Param('id') id: string, @Body() updateData: any) {
    return this.transactionsService.update(id, updateData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete transaction' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  async remove(@Param('id') id: string) {
    return this.transactionsService.remove(id);
  }
}
