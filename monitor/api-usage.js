// monitor/api-usage.js

// Store usage stats in memory
const apiUsage = {};

export function trackApiCall(url, success) {
  if (!apiUsage[url]) {
    apiUsage[url] = { success: 0, failure: 0 };
  }
  if (success) {
    apiUsage[url].success += 1;
  } else {
    apiUsage[url].failure += 1;
  }
}

export function getApiUsage() {
  return apiUsage;
}
