import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export async function getMySQLMetrics() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      port: process.env.MYSQL_PORT || 3306
    });

    const [rows] = await connection.query(
      'SHOW STATUS WHERE Variable_name = "Threads_connected"'
    );

    const dbConnections = rows.length > 0 ? parseInt(rows[0].Value, 10) : 0;
    return { dbConnections };
  } catch (error) {
    console.error('❌ MySQL metrics error:', error.message);
    return { dbConnections: null };
  } finally {
    if (connection) await connection.end();
  }
}
