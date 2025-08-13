export function getSystemMetrics() {
  const memoryUsage = process.memoryUsage();
  return {
    rssMB: (memoryUsage.rss / 1024 / 1024).toFixed(2),
    heapUsedMB: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2)
  };
}
