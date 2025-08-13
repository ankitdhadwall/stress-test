// monitor/redis-metrics.js
import dotenv from 'dotenv';
import { createCluster } from 'redis';

dotenv.config();

export async function collectRedisMetrics() {
  try {
    const cluster = createCluster({
      rootNodes: [
        {
          url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
        },
      ],
      defaults: {
        socket: {
          tls: process.env.REDIS_TLS === 'true',
        },
      },
    });

    cluster.on('error', (err) => console.error('❌ Redis Cluster Error:', err));

    await cluster.connect();

    const info = await cluster.info();
    const stats = parseRedisInfo(info);

    console.log('\n📊 Redis Metrics:');
    console.log(`Connections Created: ${stats.connected_clients}`);
    console.log(`Memory Used: ${stats.used_memory_human}`);
    console.log(`Total Commands Processed: ${stats.total_commands_processed}`);

    await cluster.disconnect();
  } catch (error) {
    console.error('❌ Error collecting Redis metrics:', error);
  }
}

function parseRedisInfo(infoString) {
  const lines = infoString.split('\n');
  const info = {};
  for (const line of lines) {
    if (line && !line.startsWith('#')) {
      const [key, value] = line.split(':');
      info[key] = value;
    }
  }
  return info;
}
