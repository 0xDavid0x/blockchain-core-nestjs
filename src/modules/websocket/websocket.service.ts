import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Transaction } from '../../database/entities/transaction.entity';
import { BlockchainWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  private readonly logger = new Logger(WebSocketService.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    private readonly webSocketGateway: BlockchainWebSocketGateway,
  ) {}

  // broadcastNewBlock method removed - Block entity deleted

  async broadcastNewTransaction(transactionData: Partial<Transaction>, addresses?: string[]) {
    try {
      // Save transaction to database
      const transaction = this.transactionRepository.create(transactionData);
      const savedTransaction = await this.transactionRepository.save(transaction);

      // Broadcast to WebSocket clients
      this.webSocketGateway.broadcastNewTransaction(savedTransaction, transactionData.network);

      // If specific addresses are provided, broadcast to those address rooms
      if (addresses && addresses.length > 0) {
        for (const address of addresses) {
          this.webSocketGateway.broadcastNewTransaction(
            savedTransaction,
            transactionData.network,
            address,
          );
        }
      }

      this.logger.log(
        `Broadcasted new transaction: ${savedTransaction.hash} for network: ${transactionData.network}`,
      );
    } catch (error) {
      this.logger.error(`Error broadcasting new transaction:`, error);
    }
  }

  // broadcastAddressUpdate method removed - Address entity deleted

  async getConnectedClientsInfo() {
    return {
      connectedClients: this.webSocketGateway.getConnectedClientsCount(),
      connectedUsers: this.webSocketGateway.getConnectedUsers().map((user) => ({
        id: user.sub,
        email: user.email,
        username: user.username,
        role: user.role,
      })),
    };
  }

  async sendMessageToUser(userId: string, event: string, data: any) {
    this.webSocketGateway.server.to(`user:${userId}`).emit(event, {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  async sendMessageToRoom(room: string, event: string, data: any) {
    this.webSocketGateway.server.to(room).emit(event, {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }
}
