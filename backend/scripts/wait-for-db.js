const mysql = require('mysql2/promise');

const timeoutMs = Number(process.env.DB_WAIT_TIMEOUT_MS || 120000);
const retryIntervalMs = Number(process.env.DB_WAIT_INTERVAL_MS || 2000);
const startedAt = Date.now();

async function waitForDatabase() {
  let lastError;

  while (Date.now() - startedAt < timeoutMs) {
    let connection;
    try {
      connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'bd_hotel_system_pms',
      });
      await connection.query('SELECT 1');
      console.log('MySQL acepta consultas.');
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, retryIntervalMs));
    } finally {
      if (connection) await connection.end().catch(() => {});
    }
  }

  throw new Error(
    `MySQL no estuvo listo tras ${timeoutMs} ms: ${lastError?.code || lastError?.message}`,
  );
}

waitForDatabase().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
