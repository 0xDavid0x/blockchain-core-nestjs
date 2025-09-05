# Blockchain Core API

A scalable NestJS PostgreSQL core for Blockchain team with real-time WebSocket support, background workers, and comprehensive blockchain data management.

## 🚀 Features

- **Scalable Architecture**: Modular design with clear separation of concerns
- **Real-time Updates**: WebSocket gateway for live blockchain data
- **Background Workers**: Bull Queue system for processing blockchain data
- **Authentication**: JWT-based authentication with role-based access control
- **Database**: PostgreSQL with TypeORM for robust data management
- **Caching**: Redis for high-performance caching and queue management
- **API Documentation**: Swagger/OpenAPI documentation
- **Health Monitoring**: Comprehensive health checks and monitoring
- **Docker Support**: Full containerization with Docker Compose
- **Rate Limiting**: Built-in rate limiting and security features

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Client    │    │   Mobile App    │    │   Admin Panel   │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      Nginx Proxy          │
                    └─────────────┬─────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │    NestJS Application     │
                    │  ┌─────────────────────┐  │
                    │  │   API Controllers   │  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │   WebSocket Gateway │  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │   Business Logic    │  │
                    │  └─────────────────────┘  │
                    └─────────────┬─────────────┘
                                 │
          ┌──────────────────────┼──────────────────────┐
          │                      │                      │
┌─────────▼─────────┐    ┌───────▼───────┐    ┌────────▼────────┐
│   PostgreSQL      │    │     Redis     │    │  Worker Service │
│   Database        │    │   Cache/Queue │    │  (Bull Queue)   │
└───────────────────┘    └───────────────┘    └─────────────────┘
```

## 📦 Modules

### Core Modules

- **Auth Module**: User authentication and authorization
- **Users Module**: User management and profiles
- **Blocks Module**: Blockchain block data management
- **Transactions Module**: Transaction processing and analysis
- **Addresses Module**: Address tracking and balance management
- **WebSocket Module**: Real-time data broadcasting
- **Worker Module**: Background job processing
- **Health Module**: System health monitoring

### Database Entities

- **User**: User accounts and authentication
- **Block**: Blockchain block information
- **Transaction**: Transaction data and metadata
- **Address**: Address tracking and balances
- **Wallet**: User wallet management

## 🛠️ Installation

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+

### Quick Start with Docker

1. **Clone the repository**

```bash
git clone <repository-url>
cd blockchain-core
```

2. **Set up environment variables**

```bash
cp env.example .env
# Edit .env with your configuration
```

3. **Start the services**

```bash
docker-compose up -d
```

4. **Access the application**

- API: http://localhost:3000/api/v1
- Documentation: http://localhost:3000/api/v1/docs
- Health Check: http://localhost:3000/api/v1/health

### Manual Installation

1. **Install dependencies**

```bash
npm install
```

2. **Set up the database**

```bash
# Create PostgreSQL database
createdb blockchain_core

# Run migrations (if any)
npm run migration:run
```

3. **Start Redis**

```bash
redis-server
```

4. **Start the application**

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

5. **Start the worker (in another terminal)**

```bash
# Development
npm run worker:dev

# Production
npm run worker
```

## 🔧 Configuration

### Environment Variables

```bash
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=blockchain_core

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

ETHEREUM_RPC_URL=https://ethereum-rpc.publicnode.com

# Worker Configuration
WORKER_CONCURRENCY=5
WORKER_DELAY=1000
```

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/profile` - Get user profile
- `PUT /api/v1/auth/change-password` - Change password

### Blockchain Endpoints

- `GET /api/v1/blocks` - Get blocks with filtering
- `GET /api/v1/blocks/latest` - Get latest block
- `GET /api/v1/blocks/stats` - Get blockchain statistics
- `GET /api/v1/transactions` - Get transactions with filtering
- `GET /api/v1/transactions/recent` - Get recent transactions
- `GET /api/v1/addresses` - Get addresses with filtering
- `GET /api/v1/addresses/top` - Get top addresses by balance

### WebSocket Events

- `subscribe_blocks` - Subscribe to new blocks
- `subscribe_transactions` - Subscribe to new transactions
- `subscribe_address` - Subscribe to address updates
- `new_block` - New block broadcast
- `new_transaction` - New transaction broadcast
- `address_update` - Address balance update

## 🔄 Worker System

The worker system processes blockchain data in the background:

### Job Types

- `sync_blocks` - Synchronize blocks from blockchain
- `sync_transactions` - Synchronize transactions
- `process_block` - Process individual block
- `process_transaction` - Process individual transaction

### Queue Management

```bash
# Get queue statistics
GET /api/v1/health/queues

# Monitor worker performance
docker logs blockchain-worker
```

## 🏥 Health Monitoring

### Health Endpoints

- `GET /api/v1/health` - Overall system health
- `GET /api/v1/health/database` - Database health
- `GET /api/v1/health/redis` - Redis health
- `GET /api/v1/health/queues` - Queue health
- `GET /api/v1/health/websocket` - WebSocket health
- `GET /api/v1/health/system` - System information

## 🚀 Deployment

### Production Deployment

1. **Build the application**

```bash
docker-compose -f docker-compose.prod.yml build
```

2. **Deploy with Docker Compose**

```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. **Set up SSL certificates**

```bash
# Place SSL certificates in nginx/ssl/
# Update nginx.conf for HTTPS
```

### Scaling

The application is designed to scale horizontally:

1. **Scale API instances**

```bash
docker-compose up -d --scale app=3
```

2. **Scale worker instances**

```bash
docker-compose up -d --scale worker=5
```

3. **Use load balancer**

```bash
# Configure nginx or external load balancer
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📊 Monitoring

### Logs

```bash
# Application logs
docker logs blockchain-app

# Worker logs
docker logs blockchain-worker

# Database logs
docker logs blockchain-postgres
```

### Metrics

- Health check endpoints provide system metrics
- Database statistics available via API
- Queue statistics for worker monitoring

## 🔒 Security

- JWT-based authentication
- Rate limiting on all endpoints
- Input validation and sanitization
- SQL injection protection via TypeORM
- CORS configuration
- Security headers via Helmet
- Password hashing with bcrypt

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Check the API documentation
- Review the health endpoints for system status

## 🔮 Roadmap

- [ ] Multi-blockchain support (Ethereum, etc.)
- [ ] Advanced analytics and reporting
- [ ] GraphQL API
- [ ] Microservices architecture
- [ ] Kubernetes deployment
- [ ] Advanced monitoring with Prometheus/Grafana
- [ ] Machine learning integration for anomaly detection
