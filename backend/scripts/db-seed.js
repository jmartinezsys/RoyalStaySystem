// Puebla la base de datos con database/seeds/PoblarBD_database.sql
// (clientes, empleados, habitaciones, salones, reservas, consumos, facturas...).
// Uso: npm run db:seed   (requiere haber ejecutado antes npm run db:migrate)

const { runSqlFile } = require('./sql-runner');

async function main() {
  await runSqlFile('database/seeds/PoblarBD_database.sql', 'db:seed');
}

main().catch((error) => {
  console.error(`db:seed: ${error.message}`);
  process.exit(1);
});
