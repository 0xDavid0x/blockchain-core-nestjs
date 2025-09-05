import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../../database/entities/user.entity';
import { Wallet } from '../../database/entities/wallet.entity';

export interface UserQueryOptions {
  role?: string;
  status?: string;
  isEmailVerified?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'lastLoginAt' | 'username' | 'email';
  sortOrder?: 'ASC' | 'DESC';
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
  ) {}

  async findAll(options: UserQueryOptions = {}) {
    const {
      role,
      status,
      isEmailVerified,
      limit = 20,
      offset = 0,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = options;

    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    if (status) {
      queryBuilder.andWhere('user.status = :status', { status });
    }

    if (isEmailVerified !== undefined) {
      queryBuilder.andWhere('user.isEmailVerified = :isEmailVerified', { isEmailVerified });
    }

    queryBuilder
      .orderBy(`user.${sortBy}`, sortOrder)
      .limit(limit)
      .offset(offset);

    const [users, total] = await queryBuilder.getManyAndCount();

    // Remove sensitive information
    const sanitizedUsers = users.map(user => {
      const { password, twoFactorSecret, ...sanitizedUser } = user;
      return sanitizedUser;
    });

    return {
      users: sanitizedUsers,
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    };
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['wallets'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const { password, twoFactorSecret, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  async findByEmail(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['wallets'],
    });

    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    return user;
  }

  async findByUsername(username: string) {
    const user = await this.userRepository.findOne({
      where: { username },
      relations: ['wallets'],
    });

    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }

    const { password, twoFactorSecret, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  async updateProfile(id: string, updateData: Partial<User>) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Remove sensitive fields that shouldn't be updated through this method
    const { password, twoFactorSecret, ...allowedUpdates } = updateData;

    const updatedUser = await this.userRepository.save({
      ...user,
      ...allowedUpdates,
    });

    const { password: _, twoFactorSecret: __, ...sanitizedUser } = updatedUser;
    return sanitizedUser;
  }

  async updatePassword(id: string, oldPassword: string, newPassword: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
      throw new BadRequestException('Invalid old password');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.update(id, {
      password: hashedNewPassword,
    });

    return { message: 'Password updated successfully' };
  }

  async updateStatus(id: string, status: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const validStatuses = ['active', 'inactive', 'suspended', 'banned'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    await this.userRepository.update(id, { status });

    return { message: 'User status updated successfully' };
  }

  async updateRole(id: string, role: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const validRoles = ['user', 'admin', 'moderator', 'viewer'];
    if (!validRoles.includes(role)) {
      throw new BadRequestException(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }

    await this.userRepository.update(id, { role });

    return { message: 'User role updated successfully' };
  }

  async verifyEmail(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.userRepository.update(id, { isEmailVerified: true });

    return { message: 'Email verified successfully' };
  }

  async enable2FA(id: string, secret: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.userRepository.update(id, {
      is2FAEnabled: true,
      twoFactorSecret: secret,
    });

    return { message: '2FA enabled successfully' };
  }

  async disable2FA(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.userRepository.update(id, {
      is2FAEnabled: false,
      twoFactorSecret: null,
    });

    return { message: '2FA disabled successfully' };
  }

  async getUserStats() {
    const [
      totalUsers,
      activeUsers,
      verifiedUsers,
      adminUsers,
      usersWith2FA,
    ] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { status: 'active' } }),
      this.userRepository.count({ where: { isEmailVerified: true } }),
      this.userRepository.count({ where: { role: 'admin' } }),
      this.userRepository.count({ where: { is2FAEnabled: true } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      verifiedUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      adminUsers,
      regularUsers: totalUsers - adminUsers,
      usersWith2FA,
      usersWithout2FA: totalUsers - usersWith2FA,
    };
  }

  async getRecentUsers(limit = 10) {
    const users = await this.userRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });

    const sanitizedUsers = users.map(user => {
      const { password, twoFactorSecret, ...sanitizedUser } = user;
      return sanitizedUser;
    });

    return {
      users: sanitizedUsers,
      total: sanitizedUsers.length,
    };
  }

  async searchUsers(query: string, limit = 20) {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .where('user.username ILIKE :query OR user.email ILIKE :query OR user.firstName ILIKE :query OR user.lastName ILIKE :query', {
        query: `%${query}%`,
      })
      .orderBy('user.createdAt', 'DESC')
      .limit(limit)
      .getMany();

    const sanitizedUsers = users.map(user => {
      const { password, twoFactorSecret, ...sanitizedUser } = user;
      return sanitizedUser;
    });

    return {
      users: sanitizedUsers,
      total: sanitizedUsers.length,
      query,
    };
  }

  async deleteUser(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Soft delete by updating status
    await this.userRepository.update(id, { status: 'deleted' });

    return { message: 'User deleted successfully' };
  }
}
