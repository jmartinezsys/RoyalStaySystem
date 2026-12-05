// Utilidad compartida para ejecutar scripts .sql del proyecto.
// - Respeta las directivas `delimiter` (necesario para el trigger tg_actualizar_stock).
// - Lee los archivos en UTF-8 (verificado por conteo de bytes: los tres
//   .sql usan secuencias UTF-8 validas sin bytes sueltos). Leerlos como
//   latin1 producia doble codificacion en las tildes.
// - La conexion usa utf8mb4 (codificacion de las tablas del esquema).

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

// Divide un script SQL en sentencias respetando:
// - directivas `delimiter X` (el trigger tg_actualizar_stock usa `//`),
// - literales entre comillas simples/dobles/backticks (el `;` dentro de
//   un texto no termina la sentencia),
// - comentarios `-- ...` y `# ...` al final de la linea (los datos semilla
//   traen comentarios despues del `;`, ej: `...; -- Consola Videojuegos`).
function splitStatements(sqlText) {
  const statements = [];
  let delimiter = ';';
  let buffer = '';

  const pushBuffer = () => {
    const statement = buffer.trim();
    if (statement) statements.push(statement);
    buffer = '';
  };

  for (const rawLine of sqlText.split('\n')) {
    const line = rawLine.replace(/\r$/, '');
    const directive = line.trim().match(/^delimiter\s+(\S+)(?:\s+.*)?$/i);
    if (directive) {
      delimiter = directive[1];
      continue;
    }

    let quote = null;
    let i = 0;
    while (i < line.length) {
      const ch = line[i];
      const two = line.slice(i, i + 2);

      if (
        !quote &&
        (two === '--' || ch === '#') &&
        (two !== '--' || /[\s;]/.test(line[i + 2] || ' '))
      ) {
        buffer += `${line.slice(i)}\n`;
        i = line.length;
        break;
      }

      if (!quote && (ch === "'" || ch === '"' || ch === '`')) {
        quote = ch;
        buffer += ch;
        i += 1;
        continue;
      }

      if (quote && ch === quote) {
        if (quote === "'" && line[i + 1] === "'") {
          buffer += "''";
          i += 2;
          continue;
        }
        quote = null;
        buffer += ch;
        i += 1;
        continue;
      }

      if (!quote && line.startsWith(delimiter, i)) {
        pushBuffer();
        i += delimiter.length;
        continue;
      }

      buffer += ch;
      i += 1;
    }
    buffer += '\n';
  }

  pushBuffer();
  return statements;
}

async function openConnection(withDatabase) {
  return mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ...(withDatabase ? { database: process.env.DB_NAME || 'bd_hotel_system_pms' } : {}),
    charset: 'utf8mb4',
    multipleStatements: false,
  });
}

async function runSqlFile(relativePath, label) {
  const fullPath = path.join(__dirname, '..', '..', relativePath);
  const sqlText = fs.readFileSync(fullPath, 'utf8');
  const statements = splitStatements(sqlText);
  console.log(`${label}: ${statements.length} sentencias en ${relativePath}`);

  const connection = await openConnection(false);
  let ok = 0;
  try {
    for (const statement of statements) {
      try {
        await connection.query(statement);
        ok += 1;
      } catch (error) {
        if (error.code === 'ER_DB_CREATE_EXISTS') {
          throw new Error('La base de datos ya existe. Usa --fresh para reconstruirla desde cero.');
        }
        throw new Error(`Fallo al ejecutar: ${statement.slice(0, 80)}...\n${error.message}`);
      }
    }
  } finally {
    await connection.end();
  }
  console.log(`${label}: ${ok}/${statements.length} sentencias ejecutadas correctamente`);
}

async function dropDatabaseIfFresh(argv) {
  const args = Array.isArray(argv) ? argv : [argv];
  if (!args.includes('--fresh')) return;
  const dbName = process.env.DB_NAME || 'bd_hotel_system_pms';
  const connection = await openConnection(false);
  try {
    await connection.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
    console.log(`Base de datos \`${dbName}\` eliminada (--fresh)`);
  } finally {
    await connection.end();
  }
}

module.exports = { runSqlFile, dropDatabaseIfFresh, splitStatements };
