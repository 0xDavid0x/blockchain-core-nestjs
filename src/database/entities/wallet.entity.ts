import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Index,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';

@Entity('wallets')
export class Wallet {
  @ApiProperty({ description: 'Wallet ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'User ID' })
  @Column()
  @Index()
  userId: string;

  @ApiProperty({ description: 'Wallet name' })
  @Column()
  name: string;

  @ApiProperty({ description: 'Blockchain network' })
  @Column()
  @Index()
  network: string;

  @ApiProperty({ description: 'Wallet address' })
  @Column()
  @Index()
  address: string;

  @ApiProperty({ description: 'Wallet type' })
  @Column()
  type: string; // 'ethereum', etc.

  @ApiProperty({ description: 'Wallet balance' })
  @Column({ type: 'decimal', precision: 18, scale: 8, default: 0 })
  balance: number;

  @ApiProperty({ description: 'Wallet status' })
  @Column({ default: 'active' })
  status: string;

  @ApiProperty({ description: 'Is default wallet' })
  @Column({ default: false })
  isDefault: boolean;

  @ApiProperty({ description: 'Wallet metadata' })
  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  @ApiProperty({ description: 'Creation date' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.wallets)
  @JoinColumn({ name: 'userId' })
  user: User;
}
