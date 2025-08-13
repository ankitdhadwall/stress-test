import { execSync } from 'child_process';
import dotenv from 'dotenv';
import { collectRedisMetrics } from './monitor/redis-metrics.js';
import { collectDbMetrics } from './monitor/mysql-metrics.js';

dotenv.config();

async function runTest() {
  console.log('🚀 Starting Stress Test...\n');

  // Before test metrics
  console.log('📊 Initial Metrics');
  const redisBefore = await collectRedisMetrics();
  const dbBefore = await collectDbMetrics();
  logMetrics(redisBefore, dbBefore);

  // Run k6 test
  console.log('\n🔄 Running k6 Load Test...\n');
  execSync(
    `k6 run --env TEST_URL=${process.env.TEST_URL} --env API_TOKEN=${process.env.API_TOKEN} k6/stress-test.js`,
    { stdio: 'inherit' }
  );

  // After test metrics
  console.log('\n📊 Metrics After Test');
  const redisAfter = await collectRedisMetrics();
  const dbAfter = await collectDbMetrics();
  logMetrics(redisAfter, dbAfter);
}

function logMetrics(redis, db) {
  console.log(`
Redis:
  - Connections: ${redis.connections}
  - Memory Used: ${redis.memoryGB} GB

Database:
  - Connections: ${db.connections}
  - Memory Used: ${db.memoryGB} GB
  `);
}

runTest();
