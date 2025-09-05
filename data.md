// Build 1 dự án Nestjs Posgressql core cho Blockchain team, yêu cầu có thể scale được các worker,socket, kiến trúc dự án rõ ràng
// package.json
{
"name": "blockchain-core-api",
"version": "1.0.0",
"description": "Scalable NestJS PostgreSQL core for Blockchain team",
"author": "Blockchain Team",
"private": true,
"license": "UNLICENSED",
"scripts": {
"build": "nest build",
"format": "prettier --write \"src/**/\*.ts\" \"test/**/_.ts\"",
"start": "nest start",
"start:dev": "nest start --watch",
"start:debug": "nest start --debug --watch",
"start:prod": "node dist/main",
"start:worker": "node dist/worker",
"lint": "eslint \"{src,apps,libs,test}/\*\*/_.ts\" --fix",
"test": "jest",
"test:watch": "jest --watch",
"test:cov": "jest --coverage",
"test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node*modules/.bin/jest --runInBand",
"test:e2e": "jest --config ./test/jest-e2e.json",
"migration:generate": "typeorm-ts-node-commonjs migration:generate -d src/config/database.config.ts",
"migration:run": "typeorm-ts-node-commonjs migration:run -d src/config/database.config.ts",
"migration:revert": "typeorm-ts-node-commonjs migration:revert -d src/config/database.config.ts"
},
"dependencies": {
"@nestjs/common": "^10.0.0",
"@nestjs/core": "^10.0.0",
"@nestjs/platform-express": "^10.0.0",
"@nestjs/platform-socket.io": "^10.0.0",
"@nestjs/websockets": "^10.0.0",
"@nestjs/typeorm": "^10.0.0",
"@nestjs/config": "^3.0.0",
"@nestjs/jwt": "^10.0.0",
"@nestjs/passport": "^10.0.0",
"@nestjs/swagger": "^7.0.0",
"@nestjs/bull": "^10.0.1",
"@nestjs/cache-manager": "^2.0.0",
"@nestjs/schedule": "^3.0.0",
"typeorm": "^0.3.17",
"pg": "^8.11.0",
"redis": "^4.6.0",
"bull": "^4.11.0",
"socket.io": "^4.7.0",
"passport": "^0.6.0",
"passport-jwt": "^4.0.1",
"bcryptjs": "^2.4.3",
"class-validator": "^0.14.0",
"class-transformer": "^0.5.1",
"cache-manager": "^5.2.0",
"cache-manager-redis-store": "^3.0.1",
"helmet": "^7.0.0",
"compression": "^1.7.4",
"reflect-metadata": "^0.1.13",
"rxjs": "^7.8.1",
"web3": "^4.0.0",
"ethers": "^6.7.0"
},
"devDependencies": {
"@nestjs/cli": "^10.0.0",
"@nestjs/schematics": "^10.0.0",
"@nestjs/testing": "^10.0.0",
"@types/express": "^4.17.17",
"@types/jest": "^29.5.2",
"@types/node": "^20.3.1",
"@types/supertest": "^2.0.12",
"@types/bcryptjs": "^2.4.2",
"@types/passport-jwt": "^3.0.9",
"@typescript-eslint/eslint-plugin": "^6.0.0",
"@typescript-eslint/parser": "^6.0.0",
"eslint": "^8.42.0",
"eslint-config-prettier": "^9.0.0",
"eslint-plugin-prettier": "^5.0.0",
"jest": "^29.5.0",
"prettier": "^3.0.0",
"source-map-support": "^0.5.21",
"supertest": "^6.3.3",
"ts-jest": "^29.1.0",
"ts-loader": "^9.4.3",
"ts-node": "^10.9.1",
"tsconfig-paths": "^4.2.1",
"typescript": "^5.1.3"
},
"jest": {
"moduleFileExtensions": [
"js",
"json",
"ts"
],
"rootDir": "src",
"testRegex": ".*\\.spec\\.ts$",
    "transform": {
      "^.+\\.(t|j)s$": "ts-jest"
},
"collectCoverageFrom": [
"\*\*/_.(t|j)s"
],
"coverageDirectory": "../coverage",
"testEnvironment": "node"
}
}

// =================================
// PROJECT STRUCTURE
// =================================
/_
blockchain-core-api/
├── src/
│ ├── app.module.ts
│ ├── main.ts
│ ├── worker.ts
│ ├── common/
│ │ ├── decorators/
│ │ │ ├── auth.decorator.ts
│ │ │ └── roles.decorator.ts
│ │ ├── dto/
│ │ │ ├── pagination.dto.ts
│ │ │ └── base-response.dto.ts
│ │ ├── exceptions/
│ │ │ └── custom.exception.ts
│ │ ├── filters/
│ │ │ └── http-exception.filter.ts
│ │ ├── guards/
│ │ │ ├── auth.guard.ts
│ │ │ └── roles.guard.ts
│ │ ├── interceptors/
│ │ │ ├── logging.interceptor.ts
│ │ │ └── transform.interceptor.ts
│ │ ├── pipes/
│ │ │ └── validation.pipe.ts
│ │ └── utils/
│ │ ├── crypto.util.ts
│ │ └── response.util.ts
│ ├── config/
│ │ ├── app.config.ts
│ │ ├── database.config.ts
│ │ ├── redis.config.ts
│ │ └── queue.config.ts
│ ├── database/
│ │ ├── entities/
│ │ │ ├── base.entity.ts
│ │ │ ├── user.entity.ts
│ │ │ ├── wallet.entity.ts
│ │ │ ├── transaction.entity.ts
│ │ │ └── block.entity.ts
│ │ └── migrations/
│ ├── modules/
│ │ ├── auth/
│ │ │ ├── auth.controller.ts
│ │ │ ├── auth.service.ts
│ │ │ ├── auth.module.ts
│ │ │ ├── dto/
│ │ │ │ ├── login.dto.ts
│ │ │ │ └── register.dto.ts
│ │ │ └── strategies/
│ │ │ └── jwt.strategy.ts
│ │ ├── users/
│ │ │ ├── users.controller.ts
│ │ │ ├── users.service.ts
│ │ │ ├── users.module.ts
│ │ │ └── dto/
│ │ │ ├── create-user.dto.ts
│ │ │ └── update-user.dto.ts
│ │ ├── blockchain/
│ │ │ ├── blockchain.controller.ts
│ │ │ ├── blockchain.service.ts
│ │ │ ├── blockchain.module.ts
│ │ │ ├── blockchain.gateway.ts
│ │ │ ├── dto/
│ │ │ │ ├── transaction.dto.ts
│ │ │ │ └── block.dto.ts
│ │ │ └── processors/
│ │ │ ├── block.processor.ts
│ │ │ └── transaction.processor.ts
│ │ └── websocket/
│ │ ├── websocket.gateway.ts
│ │ ├── websocket.module.ts
│ │ └── websocket.service.ts
│ └── workers/
│ ├── blockchain-worker.ts
│ ├── notification-worker.ts
│ └── data-sync-worker.ts
├── docker/
│ ├── Dockerfile
│ ├── docker-compose.yml
│ └── docker-compose.prod.yml
├── k8s/
│ ├── deployment.yaml
│ ├── service.yaml
│ ├── configmap.yaml
│ └── hpa.yaml
├── .env
├── .env.example
├── .gitignore
├── README.md
├── nest-cli.json
└── tsconfig.json
_/

// =================================
// MAIN APPLICATION FILES
// =================================

// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import \* as compression from 'compression';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
const app = await NestFactory.create(AppModule, {
cors: true,
logger: ['error', 'warn', 'log', 'debug', 'verbose'],
});

const configService = app.get(ConfigService);

// Security middleware
app.use(helmet());
app.use(compression());

// Global pipes, filters, and interceptors
app.useGlobalPipes(new ValidationPipe({
transform: true,
whitelist: true,
forbidNonWhitelisted: true,
}));
app.useGlobalFilters(new HttpExceptionFilter());
app.useGlobalInterceptors(new TransformInterceptor());
app.useGlobalInterceptors(new LoggingInterceptor());

// API prefix
app.setGlobalPrefix('api/v1');

// Swagger documentation
const config = new DocumentBuilder()
.setTitle('Blockchain Core API')
.setDescription('Scalable blockchain core API for processing transactions and blocks')
.setVersion('1.0')
.addBearerAuth()
.build();
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('docs', app, document);

const port = configService.get<number>('PORT', 3000);
await app.listen(port);

console.log(`🚀 Application is running on: http://localhost:${port}`);
console.log(`📚 API Documentation: http://localhost:${port}/docs`);
}

bootstrap();

// src/worker.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BlockchainWorker } from './workers/blockchain-worker';
import { NotificationWorker } from './workers/notification-worker';
import { DataSyncWorker } from './workers/data-sync-worker';

async function bootstrap() {
const app = await NestFactory.createApplicationContext(AppModule);

// Initialize workers
const blockchainWorker = app.get(BlockchainWorker);
const notificationWorker = app.get(NotificationWorker);
const dataSyncWorker = app.get(DataSyncWorker);

// Start workers
await Promise.all([
blockchainWorker.start(),
notificationWorker.start(),
dataSyncWorker.start(),
]);

console.log('🔄 Workers started successfully');

// Graceful shutdown
process.on('SIGTERM', async () => {
console.log('🛑 Shutting down workers...');
await app.close();
process.exit(0);
});
}

bootstrap();

// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { CacheModule } from '@nestjs/cache-manager';
import { ScheduleModule } from '@nestjs/schedule';
import \* as redisStore from 'cache-manager-redis-store';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BlockchainModule } from './modules/blockchain/blockchain.module';
import { WebSocketModule } from './modules/websocket/websocket.module';

import { getDatabaseConfig } from './config/database.config';
import { getRedisConfig } from './config/redis.config';
import { getQueueConfig } from './config/queue.config';

@Module({
imports: [
// Configuration
ConfigModule.forRoot({
isGlobal: true,
envFilePath: ['.env.local', '.env'],
}),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getDatabaseConfig,
      inject: [ConfigService],
    }),

    // Redis Cache
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        store: redisStore,
        ...getRedisConfig(configService),
      }),
      inject: [ConfigService],
      isGlobal: true,
    }),

    // Bull Queue
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getQueueConfig,
      inject: [ConfigService],
    }),

    // Schedule
    ScheduleModule.forRoot(),

    // Feature modules
    AuthModule,
    UsersModule,
    BlockchainModule,
    WebSocketModule,

],
})
export class AppModule {}

// =================================
// CONFIGURATION FILES
// =================================

// src/config/database.config.ts
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';

export const getDatabaseConfig = (
configService: ConfigService,
): TypeOrmModuleOptions => ({
type: 'postgres',
host: configService.get<string>('DB_HOST', 'localhost'),
port: configService.get<number>('DB_PORT', 5432),
username: configService.get<string>('DB_USERNAME', 'postgres'),
password: configService.get<string>('DB_PASSWORD', 'password'),
database: configService.get<string>('DB_NAME', 'blockchain_core'),
entities: [__dirname + '/../database/entities/*.entity{.ts,.js}'],
migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
synchronize: configService.get<boolean>('DB_SYNC', false),
logging: configService.get<boolean>('DB_LOGGING', false),
ssl: configService.get<boolean>('DB_SSL', false),
extra: {
max: configService.get<number>('DB_MAX_CONNECTIONS', 10),
connectionTimeoutMillis: configService.get<number>('DB_CONNECTION_TIMEOUT', 5000),
},
});

export const dataSourceConfig: DataSourceOptions = {
type: 'postgres',
host: process.env.DB_HOST || 'localhost',
port: parseInt(process.env.DB_PORT) || 5432,
username: process.env.DB_USERNAME || 'postgres',
password: process.env.DB_PASSWORD || 'password',
database: process.env.DB_NAME || 'blockchain_core',
entities: [__dirname + '/../database/entities/*.entity{.ts,.js}'],
migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
};

export default new DataSource(dataSourceConfig);

// src/config/redis.config.ts
import { ConfigService } from '@nestjs/config';

export const getRedisConfig = (configService: ConfigService) => ({
host: configService.get<string>('REDIS_HOST', 'localhost'),
port: configService.get<number>('REDIS_PORT', 6379),
password: configService.get<string>('REDIS_PASSWORD'),
db: configService.get<number>('REDIS_DB', 0),
retryDelayOnFailover: 100,
maxRetriesPerRequest: 3,
lazyConnect: true,
keepAlive: 1000,
});

// src/config/queue.config.ts
import { ConfigService } from '@nestjs/config';

export const getQueueConfig = (configService: ConfigService) => ({
redis: {
host: configService.get<string>('REDIS_HOST', 'localhost'),
port: configService.get<number>('REDIS_PORT', 6379),
password: configService.get<string>('REDIS_PASSWORD'),
db: configService.get<number>('REDIS_QUEUE_DB', 1),
},
defaultJobOptions: {
removeOnComplete: 50,
removeOnFail: 100,
attempts: 3,
backoff: {
type: 'exponential',
delay: 2000,
},
},
});

// =================================
// BASE ENTITY
// =================================

// src/database/entities/base.entity.ts
import {
PrimaryGeneratedColumn,
CreateDateColumn,
UpdateDateColumn,
DeleteDateColumn,
Column,
} from 'typeorm';

export abstract class BaseEntity {
@PrimaryGeneratedColumn('uuid')
id: string;

@CreateDateColumn({ name: 'created_at' })
createdAt: Date;

@UpdateDateColumn({ name: 'updated_at' })
updatedAt: Date;

@DeleteDateColumn({ name: 'deleted_at' })
deletedAt?: Date;

@Column({ name: 'created_by', nullable: true })
createdBy?: string;

@Column({ name: 'updated_by', nullable: true })
updatedBy?: string;
}

// =================================
// ENTITIES
// =================================

// src/database/entities/user.entity.ts
import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Wallet } from './wallet.entity';

export enum UserRole {
ADMIN = 'admin',
USER = 'user',
OPERATOR = 'operator',
}

export enum UserStatus {
ACTIVE = 'active',
INACTIVE = 'inactive',
SUSPENDED = 'suspended',
}

@Entity('users')
@Index(['email'], { unique: true })
@Index(['username'], { unique: true })
export class User extends BaseEntity {
@Column({ unique: true })
email: string;

@Column({ unique: true })
username: string;

@Column({ name: 'password_hash' })
passwordHash: string;

@Column({ name: 'first_name', nullable: true })
firstName?: string;

@Column({ name: 'last_name', nullable: true })
lastName?: string;

@Column({
type: 'enum',
enum: UserRole,
default: UserRole.USER,
})
role: UserRole;

@Column({
type: 'enum',
enum: UserStatus,
default: UserStatus.ACTIVE,
})
status: UserStatus;

@Column({ name: 'last_login_at', nullable: true })
lastLoginAt?: Date;

@Column({ name: 'email_verified', default: false })
emailVerified: boolean;

@Column({ name: 'two_factor_enabled', default: false })
twoFactorEnabled: boolean;

@OneToMany(() => Wallet, wallet => wallet.user)
wallets: Wallet[];
}

// src/database/entities/wallet.entity.ts
import { Entity, Column, ManyToOne, OneToMany, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { Transaction } from './transaction.entity';

export enum WalletType {
HOT = 'hot',
COLD = 'cold',
MULTISIG = 'multisig',
}

export enum WalletStatus {
ACTIVE = 'active',
INACTIVE = 'inactive',
FROZEN = 'frozen',
}

@Entity('wallets')
@Index(['address'], { unique: true })
@Index(['userId'])
export class Wallet extends BaseEntity {
@Column({ unique: true })
address: string;

@Column({ name: 'private_key_encrypted', nullable: true })
privateKeyEncrypted?: string;

@Column()
network: string;

@Column({
type: 'enum',
enum: WalletType,
default: WalletType.HOT,
})
type: WalletType;

@Column({
type: 'enum',
enum: WalletStatus,
default: WalletStatus.ACTIVE,
})
status: WalletStatus;

@Column({ type: 'decimal', precision: 36, scale: 18, default: '0' })
balance: string;

@Column({ name: 'user_id' })
userId: string;

@ManyToOne(() => User, user => user.wallets)
@JoinColumn({ name: 'user_id' })
user: User;

@OneToMany(() => Transaction, transaction => transaction.fromWallet)
sentTransactions: Transaction[];

@OneToMany(() => Transaction, transaction => transaction.toWallet)
receivedTransactions: Transaction[];
}

// src/database/entities/transaction.entity.ts
import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Wallet } from './wallet.entity';
import { Block } from './block.entity';

export enum TransactionStatus {
PENDING = 'pending',
CONFIRMED = 'confirmed',
FAILED = 'failed',
CANCELLED = 'cancelled',
}

export enum TransactionType {
TRANSFER = 'transfer',
DEPOSIT = 'deposit',
WITHDRAWAL = 'withdrawal',
SWAP = 'swap',
STAKE = 'stake',
UNSTAKE = 'unstake',
}

@Entity('transactions')
@Index(['hash'], { unique: true })
@Index(['fromWalletId'])
@Index(['toWalletId'])
@Index(['blockId'])
@Index(['status'])
@Index(['createdAt'])
export class Transaction extends BaseEntity {
@Column({ unique: true })
hash: string;

@Column({ name: 'from_address' })
fromAddress: string;

@Column({ name: 'to_address' })
toAddress: string;

@Column({ type: 'decimal', precision: 36, scale: 18 })
amount: string;

@Column({ type: 'decimal', precision: 36, scale: 18, default: '0' })
fee: string;

@Column()
network: string;

@Column({
type: 'enum',
enum: TransactionType,
default: TransactionType.TRANSFER,
})
type: TransactionType;

@Column({
type: 'enum',
enum: TransactionStatus,
default: TransactionStatus.PENDING,
})
status: TransactionStatus;

@Column({ name: 'block_number', nullable: true })
blockNumber?: number;

@Column({ name: 'transaction_index', nullable: true })
transactionIndex?: number;

@Column({ name: 'gas_used', nullable: true })
gasUsed?: string;

@Column({ name: 'gas_price', nullable: true })
gasPrice?: string;

@Column({ type: 'text', nullable: true })
data?: string;

@Column({ name: 'confirmed_at', nullable: true })
confirmedAt?: Date;

@Column({ name: 'from_wallet_id', nullable: true })
fromWalletId?: string;

@Column({ name: 'to_wallet_id', nullable: true })
toWalletId?: string;

@Column({ name: 'block_id', nullable: true })
blockId?: string;

@ManyToOne(() => Wallet, wallet => wallet.sentTransactions)
@JoinColumn({ name: 'from_wallet_id' })
fromWallet?: Wallet;

@ManyToOne(() => Wallet, wallet => wallet.receivedTransactions)
@JoinColumn({ name: 'to_wallet_id' })
toWallet?: Wallet;

@ManyToOne(() => Block, block => block.transactions)
@JoinColumn({ name: 'block_id' })
block?: Block;
}

// src/database/entities/block.entity.ts
import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Transaction } from './transaction.entity';

@Entity('blocks')
@Index(['hash'], { unique: true })
@Index(['number'], { unique: true })
@Index(['network'])
export class Block extends BaseEntity {
@Column({ unique: true })
hash: string;

@Column({ unique: true })
number: number;

@Column({ name: 'parent_hash' })
parentHash: string;

@Column()
network: string;

@Column({ name: 'timestamp' })
timestamp: Date;

@Column({ name: 'transaction_count', default: 0 })
transactionCount: number;

@Column({ type: 'decimal', precision: 36, scale: 18, default: '0' })
size: string;

@Column({ name: 'gas_limit', nullable: true })
gasLimit?: string;

@Column({ name: 'gas_used', nullable: true })
gasUsed?: string;

@Column({ nullable: true })
miner?: string;

@Column({ type: 'decimal', precision: 36, scale: 18, nullable: true })
difficulty?: string;

@Column({ name: 'total_difficulty', type: 'decimal', precision: 36, scale: 18, nullable: true })
totalDifficulty?: string;

@OneToMany(() => Transaction, transaction => transaction.block)
transactions: Transaction[];
}

// =================================
// ENVIRONMENT CONFIGURATION
// =================================

// .env.example
NODE_ENV=development
PORT=3000

# Database

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=blockchain_core
DB_SYNC=false
DB_LOGGING=false
DB_SSL=false
DB_MAX_CONNECTIONS=10
DB_CONNECTION_TIMEOUT=5000

# Redis

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_QUEUE_DB=1

# JWT

JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Blockchain

ETHEREUM_RPC_URL=https://ethereum-rpc.publicnode.com
POLYGON_RPC_URL=https://polygon-rpc.com
BSC_RPC_URL=https://bsc-dataseed1.binance.org

# Worker Configuration

WORKER_CONCURRENCY=5
WORKER_MAX_JOBS=100
WORKER_RETRY_ATTEMPTS=3

# Socket.IO

SOCKET_CORS_ORIGIN=http://localhost:3000
SOCKET_TRANSPORTS=websocket,polling

# Monitoring

SENTRY_DSN=
LOG_LEVEL=info

// nest-cli.json
{
"$schema": "https://json.schemastore.org/nest-cli",
"collection": "@nestjs/schematics",
"sourceRoot": "src",
"compilerOptions": {
"deleteOutDir": true,
"webpack": true,
"tsConfigPath": "tsconfig.json"
},
"projects": {
"blockchain-core-api": {
"type": "application",
"root": "",
"entryFile": "main",
"sourceRoot": "src",
"compilerOptions": {
"tsConfigPath": "tsconfig.json"
}
},
"worker": {
"type": "application",
"root": "",
"entryFile": "worker",
"sourceRoot": "src",
"compilerOptions": {
"tsConfigPath": "tsconfig.json"
}
}
}
}

// tsconfig.json
{
"compilerOptions": {
"module": "commonjs",
"declaration": true,
"removeComments": true,
"emitDecoratorMetadata": true,
"experimentalDecorators": true,
"allowSyntheticDefaultImports": true,
"target": "ES2021",
"sourceMap": true,
"outDir": "./dist",
"baseUrl": "./",
"incremental": true,
"skipLibCheck": true,
"strictNullChecks": false,
"noImplicitAny": false,
"strictBindCallApply": false,
"forceConsistentCasingInFileNames": false,
"noFallthroughCasesInSwitch": false,
"paths": {
"@/_": ["src/_"],
"@/common/_": ["src/common/_"],
"@/config/_": ["src/config/_"],
"@/database/_": ["src/database/_"],
"@/modules/_": ["src/modules/_"],
"@/workers/_": ["src/workers/_"]
}
}
}
