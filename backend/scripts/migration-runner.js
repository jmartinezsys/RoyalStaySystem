const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { splitStatements } = require('./sql-runner');
const BASE_TABLES = [
  'tipo_documento',
  'cargo',
  'tipo_mantenimiento',
  'categoria_servicio',
  'categoria_producto',
  'cliente',
  'empleado',
  'usuario',
  'habitacion',
  'reserva',
  'reserva_habitacion',
  'salon',
  'reserva_salon',
  'servicio',
  'inventario',
  'estadia',
  'mantenimiento',
  'consumo',
  'movimiento',
  'factura',
  'detalle_factura',
];

function databaseName() {
  const name = process.env.DB_NAME || 'bd_hotel_system_pms';
  if (!/^[A-Za-z0-9_]+$/.test(name))
    throw new Error('DB_NAME solo puede contener letras, números y guion bajo');
  return name;
}

function connectionOptions(withDatabase = true) {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ...(withDatabase ? { database: databaseName() } : {}),
    charset: 'utf8mb4',
  };
}

function isDatabaseBootstrapStatement(sql) {
  const statement = sql.replace(/^(?:\s|--[^\n]*(?:\n|$)|#[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
  return /^\s*(?:create\s+database|use\s+)/i.test(statement);
}

async function migrate({ fresh = false } = {}) {
  const db = databaseName();
  const server = await mysql.createConnection(connectionOptions(false));
  try {
    if (fresh) {
      if (process.env.NODE_ENV === 'production')
        throw new Error('--fresh está deshabilitado en producción');
      await server.query(`DROP DATABASE IF EXISTS \`${db}\``);
    }
    await server.query(
      `CREATE DATABASE IF NOT EXISTS \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await server.end();
  }

  let connection = await mysql.createConnection(connectionOptions());
  try {
    const [tables] = await connection.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = ? AND table_type = 'BASE TABLE' AND table_name IN (?)",
      [db, BASE_TABLES],
    );
    if (tables.length === 0) {
      const baseline = path.resolve(__dirname, '../../database/scripts/database.sql');
      const statements = splitStatements(fs.readFileSync(baseline, 'utf8')).filter(
        (sql) => !isDatabaseBootstrapStatement(sql),
      );
      for (const sql of statements) await connection.query(sql);
      console.log(`Esquema inicial aplicado (${statements.length} sentencias)`);
    } else if (tables.length !== BASE_TABLES.length) {
      const present = new Set(tables.map((row) => row.table_name));
      const missing = BASE_TABLES.filter((name) => !present.has(name));
      throw new Error(
        `El esquema existente está incompleto; faltan: ${missing.join(', ')}. No se aplicaron migraciones ni se borraron datos.`,
      );
    }

    await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(160) PRIMARY KEY,
      aplicado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    const [baselineRows] = await connection.execute(
      'SELECT version FROM schema_migrations WHERE version = ?',
      ['000_baseline'],
    );
    if (baselineRows.length === 0) {
      await connection.execute('INSERT INTO schema_migrations (version) VALUES (?)', [
        '000_baseline',
      ]);
    }

    const directory = path.resolve(__dirname, '../../database/migrations');
    const files = fs.existsSync(directory)
      ? fs
          .readdirSync(directory)
          .filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
          .sort()
      : [];
    for (const file of files) {
      const [applied] = await connection.execute(
        'SELECT version FROM schema_migrations WHERE version = ?',
        [file],
      );
      if (applied.length) continue;
      const statements = splitStatements(fs.readFileSync(path.join(directory, file), 'utf8'));
      for (const sql of statements) {
        try {
          await connection.query(sql);
        } catch (error) {
          // MySQL commits DDL statements individually. If a migration stopped
          // after creating an index, allow a retry to continue past that index.
          const isDuplicateIndex =
            error.code === 'ER_DUP_KEYNAME' && /^\s*CREATE\s+(UNIQUE\s+)?INDEX\b/i.test(sql);
          if (!isDuplicateIndex) throw error;
        }
      }
      await connection.execute('INSERT INTO schema_migrations (version) VALUES (?)', [file]);
      console.log(`Migración aplicada: ${file}`);
    }
  } finally {
    await connection.end();
  }
}

module.exports = { migrate };
