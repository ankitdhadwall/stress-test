import fs from 'fs';

export async function generateHTMLReport(metrics) {
  const avgResponse = (metrics.api_times.reduce((a, b) => a + b, 0) / metrics.api_times.length).toFixed(2);

  const html = `
    <html>
    <head>
      <title>Stress Test Report</title>
      <style>
        body { font-family: Arial; padding: 20px; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
        table, th, td { border: 1px solid black; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
      </style>
    </head>
    <body>
      <h1>📊 Stress Test Report</h1>
      <h2>API Performance</h2>
      <p>Average Response Time: <b>${avgResponse} ms</b></p>

      <h2>MySQL Metrics</h2>
      <table>
        <tr><th>Before</th><th>After</th></tr>
        <tr><td>${metrics.mysql.connections_used}</td><td>${metrics.mysql_after.connections_used}</td></tr>
      </table>

      <h2>Redis Metrics</h2>
      <table>
        <tr><th>Connections Before</th><th>Connections After</th><th>Memory Before (GB)</th><th>Memory After (GB)</th></tr>
        <tr>
          <td>${metrics.redis.connections_used}</td>
          <td>${metrics.redis_after.connections_used}</td>
          <td>${metrics.redis.memory_used_gb}</td>
          <td>${metrics.redis_after.memory_used_gb}</td>
        </tr>
      </table>

      <h2>System Memory Usage</h2>
      <table>
        <tr><th>Used Before (GB)</th><th>Used After (GB)</th></tr>
        <tr>
          <td>${metrics.system.memory_used_gb}</td>
          <td>${metrics.system_after.memory_used_gb}</td>
        </tr>
      </table>
    </body>
    </html>
  `;

  fs.writeFileSync('report.html', html);
  console.log('✅ Report generated: report.html');
}
