import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('transactions')
export class Transaction {
  @ApiProperty({ description: 'Transaction ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Blockchain network' })
  @Column()
  @Index()
  network: string;

  @ApiProperty({ description: 'Transaction hash' })
  @Column({ unique: true })
  @Index()
  hash: string;

  @ApiProperty({ description: 'Block ID' })
  @Column()
  @Index()
  blockId: string;

  @ApiProperty({ description: 'Block height' })
  @Column()
  @Index()
  blockHeight: number;

  @ApiProperty({ description: 'Transaction index in block' })
  @Column()
  index: number;

  @ApiProperty({ description: 'Transaction version' })
  @Column()
  version: number;

  @ApiProperty({ description: 'Transaction lock time' })
  @Column()
  lockTime: number;

  @ApiProperty({ description: 'Transaction size in bytes' })
  @Column()
  size: number;

  @ApiProperty({ description: 'Transaction weight' })
  @Column()
  weight: number;

  @ApiProperty({ description: 'Transaction fee' })
  @Column({ type: 'decimal', precision: 18, scale: 8 })
  fee: number;

  @ApiProperty({ description: 'Transaction value' })
  @Column({ type: 'decimal', precision: 18, scale: 8 })
  value: number;

  @ApiProperty({ description: 'Input count' })
  @Column()
  inputCount: number;

  @ApiProperty({ description: 'Output count' })
  @Column()
  outputCount: number;

  @ApiProperty({ description: 'Transaction timestamp' })
  @Column()
  @Index()
  timestamp: Date;

  @ApiProperty({ description: 'Transaction confirmation count' })
  @Column({ default: 0 })
  confirmations: number;

  @ApiProperty({ description: 'Transaction status' })
  @Column({ default: 'pending' })
  status: string;

  @ApiProperty({ description: 'Is coinbase transaction' })
  @Column({ default: false })
  isCoinbase: boolean;

  @ApiProperty({ description: 'Creation date' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Block and Address relationships removed
}
