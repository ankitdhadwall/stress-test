import http from 'k6/http';
import { sleep } from 'k6';
import { check } from 'k6';
import dotenv from 'https://deno.land/x/dotenv/mod.ts';

// Load .env variables
const env = dotenv.config();

const TEST_URL = env.TEST_URL;
const API_TOKEN = env.API_TOKEN;
const HTTP_METHOD = env.HTTP_METHOD || 'GET';
const POST_PAYLOAD = env.POST_PAYLOAD ? JSON.parse(env.POST_PAYLOAD) : {};
const TEST_DURATION = env.TEST_DURATION || '10s';
const TEST_VUS = parseInt(env.TEST_VUS || '10');

// K6 options
export const options = {
  vus: TEST_VUS,
  duration: TEST_DURATION,
};

export default function () {
  let params = {
    headers: {
      'Content-Type': 'application/json',
      'x-authorization': `Bearer ${API_TOKEN}`,
    },
  };

  let res;
  const startTime = new Date().getTime();

  if (HTTP_METHOD.toUpperCase() === 'POST') {
    res = http.post(TEST_URL, JSON.stringify(POST_PAYLOAD), params);
  } else {
    res = http.get(TEST_URL, params);
  }

  const endTime = new Date().getTime();
  const responseTime = endTime - startTime;

  // Check response
  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  console.log(`Response Time: ${responseTime} ms | Status: ${res.status}`);

  sleep(1);
}
