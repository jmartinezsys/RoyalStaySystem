// Crea el esquema de la base de datos a partir de database/scripts/database.sql
// (21 tablas, restricciones y el trigger tg_actualizar_stock).
// Uso: npm run db:migrate [-- --fresh]   (--fresh reconstruye la BD desde cero)

const { runSqlFile, dropDatabaseIfFresh } = require('./sql-runner');

async function main() {
  await dropDatabaseIfFresh(process.argv.slice(2));
  await runSqlFile('database/scripts/database.sql', 'db:migrate');
}

main().catch((error) => {
  console.error(`db:migrate: ${error.message}`);
  process.exit(1);
});
