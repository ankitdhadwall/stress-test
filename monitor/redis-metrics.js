import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

export async function getRedisMetrics() {
  let redis;
  try {
    redis = new Redis({
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT,
      tls: process.env.REDIS_TLS === 'true' ? {} : undefined
    });

    const info = await redis.info();
    const redisClients = parseInt(info.match(/connected_clients:(\d+)/)?.[1] || 0, 10);
    const usedMemoryBytes = parseInt(info.match(/used_memory:(\d+)/)?.[1] || 0, 10);
    const redisMemoryGB = (usedMemoryBytes / (1024 ** 3)).toFixed(3);

    return { redisClients, redisMemoryGB };
  } catch (error) {
    console.error('❌ Redis metrics error:', error.message);
    return { redisClients: null, redisMemoryGB: null };
  } finally {
    if (redis) await redis.quit();
  }
}
