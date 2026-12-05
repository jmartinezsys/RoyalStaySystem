const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { splitStatements } = require('./sql-runner');
require('dotenv').config();

async function main() {
  const dbName = process.env.DB_NAME || 'bd_hotel_system_pms';
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: dbName,
    charset: 'utf8mb4',
  });
  const key = 'initial_business_seed_v1';
  try {
    await connection.query(`CREATE TABLE IF NOT EXISTS seed_runs (
      seed_key VARCHAR(120) PRIMARY KEY,
      aplicado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    const [done] = await connection.execute('SELECT seed_key FROM seed_runs WHERE seed_key = ?', [
      key,
    ]);
    if (done.length) {
      console.log('Seed inicial ya aplicado; no se modificaron datos.');
      return;
    }

    const [existing] = await connection.query('SELECT COUNT(*) AS total FROM cliente');
    if (Number(existing[0].total) > 0) {
      await connection.execute('INSERT INTO seed_runs (seed_key) VALUES (?)', [key]);
      console.log('La base contiene clientes; se conserva sin volver a cargar el seed inicial.');
      return;
    }

    const seedPath = path.resolve(__dirname, '../../database/seeds/PoblarBD_database.sql');
    const statements = splitStatements(fs.readFileSync(seedPath, 'utf8')).filter(
      (sql) => !/^\s*use\s+/i.test(sql),
    );
    await connection.beginTransaction();
    try {
      for (const statement of statements) await connection.query(statement);
      await connection.execute('INSERT INTO seed_runs (seed_key) VALUES (?)', [key]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    console.log(`Seed inicial aplicado (${statements.length} sentencias).`);
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(`db:seed: ${error.message}`);
  process.exit(1);
});
