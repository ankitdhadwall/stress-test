import 'dotenv/config';
import axios from 'axios';
import { getMySQLMetrics } from './monitor/mysql-metrics.js';
import { getRedisMetrics } from './monitor/redis-metrics.js';
import { getSystemMetrics } from './monitor/system-metrics.js';
import { trackApiCall, getApiUsage } from './monitor/api-usage.js';

// Read API endpoints from env
const apiEndpoints = process.env.API_ENDPOINTS?.split(',').map(e => e.trim()) || [];

// Function to hit an API and track success/failure
async function hitApi(url) {
  try {
    const response = await axios({
      method: process.env.HTTP_METHOD || 'GET',
      url: url,
      headers: {
        'Content-Type': 'application/json',
        'x-authorization': process.env.API_TOKEN, // token from .env
      },
      data: process.env.POST_PAYLOAD ? JSON.parse(process.env.POST_PAYLOAD) : undefined,
      timeout: 5000,
    });

    trackApiCall(url, true); // success
    console.log(`[SUCCESS] ${url} → Status: ${response.status}`);
  } catch (err) {
    trackApiCall(url, false); // failure
    if (err.response) {
      console.log(`[FAIL] ${url} → Status: ${err.response.status} | Message: ${JSON.stringify(err.response.data)}`);
    } else {
      console.log(`[FAIL] ${url} → Message: ${err.message}`);
    }
  }
}

// Function to log all metrics
async function logMetrics() {
  try {
    const mysqlMetrics = await getMySQLMetrics();
    const redisMetrics = await getRedisMetrics();
    const systemMetrics = getSystemMetrics();

    console.log(`
====================================
MySQL Connections   : ${mysqlMetrics.dbConnections}
Redis Clients       : ${redisMetrics.redisClients}
Redis Memory Used   : ${redisMetrics.redisMemoryGB} GB
Process RSS         : ${systemMetrics.rssMB} MB
Process Heap Used   : ${systemMetrics.heapUsedMB} MB
API Endpoints Usage :
${Object.entries(getApiUsage())
  .map(([url, data]) => {
    const successRate = data.total ? ((data.success / data.total) * 100).toFixed(1) : 0;
    return `${url} → ✅ ${data.success} | ❌ ${data.failure} | Success Rate: ${successRate}%`;
  })
  .join('\n')}
====================================
    `);
  } catch (err) {
    console.error('Error collecting metrics:', err);
  }
}

// Schedule metrics logging every 5 seconds
setInterval(logMetrics, 5000);

// Schedule API hits (hit each API every 1 second)
apiEndpoints.forEach(url => {
  setInterval(() => hitApi(url), 1000);
});
