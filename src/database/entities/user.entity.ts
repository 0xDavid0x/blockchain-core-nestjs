import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Wallet } from './wallet.entity';

@Entity('users')
export class User {
  @ApiProperty({ description: 'User ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Username' })
  @Column({ unique: true })
  @Index()
  username: string;

  @ApiProperty({ description: 'Email address' })
  @Column({ unique: true })
  @Index()
  email: string;

  @Exclude()
  @Column()
  password: string;

  @ApiProperty({ description: 'First name' })
  @Column()
  firstName: string;

  @ApiProperty({ description: 'Last name' })
  @Column()
  lastName: string;

  @ApiProperty({ description: 'User role' })
  @Column({ default: 'user' })
  role: string;

  @ApiProperty({ description: 'User status' })
  @Column({ default: 'active' })
  status: string;

  @ApiProperty({ description: 'Last login date' })
  @Column({ nullable: true })
  lastLoginAt: Date;

  @ApiProperty({ description: 'Email verification status' })
  @Column({ default: false })
  isEmailVerified: boolean;

  @ApiProperty({ description: 'Two-factor authentication status' })
  @Column({ default: false })
  is2FAEnabled: boolean;

  @Exclude()
  @Column({ nullable: true })
  twoFactorSecret: string;

  @ApiProperty({ description: 'Creation date' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Wallet, (wallet) => wallet.user)
  wallets: Wallet[];

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
