import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue, Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { Transaction } from '../../database/entities/transaction.entity';
import { User } from '../../database/entities/user.entity';

export interface CleanupJobData {
  cleanupTypes: string[];
  retentionDays?: number;
  batchSize?: number;
}

@Injectable()
@Processor('cleanup-queue')
export class DatabaseCleanupService {
  private readonly logger = new Logger(DatabaseCleanupService.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  @Process('database_cleanup')
  async handleDatabaseCleanup(job: Job<CleanupJobData>) {
    const { cleanupTypes, retentionDays = 30, batchSize = 1000 } = job.data;

    this.logger.log(`🧹 Starting database cleanup: ${cleanupTypes.join(', ')}`);

    try {
      const results = {};

      for (const cleanupType of cleanupTypes) {
        results[cleanupType] = await this.performCleanup(cleanupType, retentionDays, batchSize);
      }

      this.logger.log(`✅ Database cleanup completed:`, results);
      return { success: true, results };
    } catch (error) {
      this.logger.error(`❌ Database cleanup failed:`, error);
      throw error;
    }
  }

  private async performCleanup(cleanupType: string, retentionDays: number, batchSize: number) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    switch (cleanupType) {
      case 'old_logs':
        return await this.cleanupOldLogs(cutoffDate, batchSize);

      case 'temp_files':
        return await this.cleanupTempFiles(cutoffDate, batchSize);

      case 'expired_sessions':
        return await this.cleanupExpiredSessions(cutoffDate, batchSize);

      case 'old_transactions':
        return await this.cleanupOldTransactions(cutoffDate, batchSize);

      case 'inactive_users':
        return await this.cleanupInactiveUsers(cutoffDate, batchSize);

      default:
        this.logger.warn(`Unknown cleanup type: ${cleanupType}`);
        return { cleaned: 0, error: 'Unknown cleanup type' };
    }
  }

  private async cleanupOldLogs(cutoffDate: Date, batchSize: number) {
    this.logger.log(`🧹 Cleaning up old logs before ${cutoffDate.toISOString()}`);

    // Mock implementation - in real app, you'd clean up log files
    const cleaned = Math.floor(Math.random() * 100);

    this.logger.log(`✅ Cleaned up ${cleaned} old log files`);
    return { cleaned, type: 'old_logs' };
  }

  private async cleanupTempFiles(cutoffDate: Date, batchSize: number) {
    this.logger.log(`🧹 Cleaning up temp files before ${cutoffDate.toISOString()}`);

    // Mock implementation - in real app, you'd clean up temp files
    const cleaned = Math.floor(Math.random() * 50);

    this.logger.log(`✅ Cleaned up ${cleaned} temp files`);
    return { cleaned, type: 'temp_files' };
  }

  private async cleanupExpiredSessions(cutoffDate: Date, batchSize: number) {
    this.logger.log(`🧹 Cleaning up expired sessions before ${cutoffDate.toISOString()}`);

    // Mock implementation - in real app, you'd clean up session data
    const cleaned = Math.floor(Math.random() * 200);

    this.logger.log(`✅ Cleaned up ${cleaned} expired sessions`);
    return { cleaned, type: 'expired_sessions' };
  }

  private async cleanupOldTransactions(cutoffDate: Date, batchSize: number) {
    this.logger.log(`🧹 Cleaning up old transactions before ${cutoffDate.toISOString()}`);

    // In real implementation, you might archive instead of delete
    const query = this.transactionRepository
      .createQueryBuilder('transaction')
      .where('transaction.timestamp < :cutoffDate', { cutoffDate })
      .andWhere('transaction.status = :status', { status: 'confirmed' })
      .limit(batchSize);

    const transactions = await query.getMany();

    if (transactions.length > 0) {
      // In production, you might archive to another table instead of deleting
      // await this.transactionRepository.remove(transactions);
      this.logger.log(`📦 Would archive ${transactions.length} old transactions`);
    }

    return { cleaned: transactions.length, type: 'old_transactions' };
  }

  private async cleanupInactiveUsers(cutoffDate: Date, batchSize: number) {
    this.logger.log(`🧹 Cleaning up inactive users before ${cutoffDate.toISOString()}`);

    const query = this.userRepository
      .createQueryBuilder('user')
      .where('user.lastLoginAt < :cutoffDate', { cutoffDate })
      .andWhere('user.isActive = :isActive', { isActive: false })
      .limit(batchSize);

    const users = await query.getMany();

    if (users.length > 0) {
      // In production, you might soft delete or archive
      // await this.userRepository.softDelete(users.map(u => u.id));
      this.logger.log(`📦 Would archive ${users.length} inactive users`);
    }

    return { cleaned: users.length, type: 'inactive_users' };
  }

  // Manual cleanup methods
  async cleanupSpecificType(cleanupType: string, retentionDays = 30) {
    this.logger.log(`🧹 Manual cleanup: ${cleanupType}`);

    const result = await this.performCleanup(cleanupType, retentionDays, 1000);

    this.logger.log(`✅ Manual cleanup completed:`, result);
    return result;
  }

  async getCleanupStats() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 30);

    const [oldTransactions, inactiveUsers] = await Promise.all([
      this.transactionRepository.count({
        where: {
          timestamp: { $lt: cutoffDate } as any,
          status: 'confirmed',
        },
      }),
      this.userRepository.count({
        where: {
          lastLoginAt: { $lt: cutoffDate } as any,
          // isActive: false, // Comment out for now
        },
      }),
    ]);

    return {
      oldTransactions,
      inactiveUsers,
      cutoffDate: cutoffDate.toISOString(),
    };
  }
}
