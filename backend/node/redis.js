import Redis from 'ioredis';
import { config } from './config.js';

export function createRedisClients(logger) {
  const opts = {
    enableReadyCheck: true,
    lazyConnect: true, // Changed to lazy connect
    keepAlive: 1,
    connectTimeout: 3000, // Reduced timeout
    commandTimeout: 2000, // Reduced timeout
    enableOfflineQueue: false, // Disable offline queue to fail fast
    maxRetriesPerRequest: 1, // Limit retries
    retryStrategy(times) {
      // Stop retrying after 3 attempts
      if (times > 3) {
        logger.warn('Redis connection failed after 3 attempts, giving up');
        return null; // Stop retrying
      }
      // decorrelated jitter backoff: base 100ms, cap 1000ms
      const base = 100;
      const cap = 1000;
      const sleep = Math.min(cap, Math.floor(base * Math.pow(2, Math.random() * times)));
      return sleep;
    },
    reconnectOnError(err) {
      const msg = err?.message || '';
      // reconnect on READONLY or connection reset/protocol errors
      if (msg.includes('READONLY') || msg.includes('ECONNRESET') || msg.includes('NR_CLOSED')) {
        return true;
      }
      return false;
    }
  };

  const pub = new Redis(config.redisUrl, opts);
  const sub = new Redis(config.redisUrl, opts);

  const onError = (label) => (err) => {
    // Only log errors, don't crash the application
    logger.warn({ err: err.message }, `[redis:${label}] connection error - continuing without Redis`);
  };
  const onConnect = (label) => () => logger.info(`[redis:${label}] connected`);
  const onReady = (label) => () => logger.info(`[redis:${label}] ready`);

  pub.on('error', onError('pub'));
  sub.on('error', onError('sub'));
  pub.on('connect', onConnect('pub'));
  sub.on('connect', onConnect('sub'));
  pub.on('ready', onReady('pub'));
  sub.on('ready', onReady('sub'));

  return { pub, sub };
}


