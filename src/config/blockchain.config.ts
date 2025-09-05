import { registerAs } from '@nestjs/config';

export const blockchainConfig = registerAs('blockchain', () => ({
  ethereum: {
    rpcUrl: process.env.ETHEREUM_RPC_URL || 'https://ethereum-rpc.publicnode.com',
    wsUrl: process.env.ETHEREUM_WS_URL || 'wss://ethereum-rpc.publicnode.com',
    network: process.env.ETHEREUM_NETWORK || 'mainnet',
  },
  worker: {
    concurrency: parseInt(process.env.WORKER_CONCURRENCY, 10) || 5,
    delay: parseInt(process.env.WORKER_DELAY, 10) || 1000,
  },
}));
