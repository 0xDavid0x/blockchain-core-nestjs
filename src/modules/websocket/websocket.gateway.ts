import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { WebSocketService } from './websocket.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/blockchain',
})
export class BlockchainWebSocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(BlockchainWebSocketGateway.name);
  private connectedClients = new Map<string, { socket: Socket; user: JwtPayload }>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn(`Client ${client.id} connected without token`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token) as JwtPayload;

      this.connectedClients.set(client.id, {
        socket: client,
        user: payload,
      });

      this.logger.log(`Client ${client.id} connected for user ${payload.email}`);

      // Join user to their personal room
      client.join(`user:${payload.sub}`);

      // Send welcome message
      client.emit('connected', {
        message: 'Connected to blockchain real-time updates',
        user: payload.email,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(`Authentication failed for client ${client.id}:`, error.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const clientData = this.connectedClients.get(client.id);
    if (clientData) {
      this.logger.log(`Client ${client.id} disconnected for user ${clientData.user.email}`);
      this.connectedClients.delete(client.id);
    }
  }

  @SubscribeMessage('subscribe_blocks')
  async handleSubscribeBlocks(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { network?: string },
  ) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    const room = data.network ? `blocks:${data.network}` : 'blocks:all';
    client.join(room);

    this.logger.log(`User ${clientData.user.email} subscribed to ${room}`);
    client.emit('subscribed', { room, message: `Subscribed to ${room}` });
  }

  @SubscribeMessage('subscribe_transactions')
  async handleSubscribeTransactions(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { network?: string; address?: string },
  ) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    let room: string;
    if (data.address) {
      room = `transactions:${data.network || 'all'}:${data.address}`;
    } else {
      room = `transactions:${data.network || 'all'}`;
    }

    client.join(room);

    this.logger.log(`User ${clientData.user.email} subscribed to ${room}`);
    client.emit('subscribed', { room, message: `Subscribed to ${room}` });
  }

  @SubscribeMessage('subscribe_address')
  async handleSubscribeAddress(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { network: string; address: string },
  ) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    const room = `address:${data.network}:${data.address}`;
    client.join(room);

    this.logger.log(`User ${clientData.user.email} subscribed to ${room}`);
    client.emit('subscribed', { room, message: `Subscribed to ${room}` });
  }

  @SubscribeMessage('unsubscribe')
  async handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { room: string },
  ) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      client.emit('error', { message: 'Not authenticated' });
      return;
    }

    client.leave(data.room);

    this.logger.log(`User ${clientData.user.email} unsubscribed from ${data.room}`);
    client.emit('unsubscribed', { room: data.room, message: `Unsubscribed from ${data.room}` });
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    client.emit('pong', { timestamp: new Date().toISOString() });
  }

  // Methods to broadcast to specific rooms
  broadcastNewBlock(block: any, network: string) {
    this.server
      .to(`blocks:${network}`)
      .to('blocks:all')
      .emit('new_block', {
        ...block,
        timestamp: new Date().toISOString(),
      });
  }

  broadcastNewTransaction(transaction: any, network: string, address?: string) {
    const baseRoom = `transactions:${network}`;
    this.server
      .to(baseRoom)
      .to('transactions:all')
      .emit('new_transaction', {
        ...transaction,
        timestamp: new Date().toISOString(),
      });

    if (address) {
      this.server.to(`transactions:${network}:${address}`).emit('new_transaction', {
        ...transaction,
        timestamp: new Date().toISOString(),
      });
    }
  }

  broadcastAddressUpdate(address: string, network: string, data: any) {
    this.server.to(`address:${network}:${address}`).emit('address_update', {
      address,
      network,
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  // Get connected clients count
  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  // Get connected users
  getConnectedUsers(): JwtPayload[] {
    return Array.from(this.connectedClients.values()).map((client) => client.user);
  }
}
