// Aplica el esquema inicial y migraciones versionadas sin borrar datos.
// --fresh solo se permite de forma explícita en entornos no productivos.
const { migrate } = require('./migration-runner');

async function main() {
  await migrate({ fresh: process.argv.includes('--fresh') });
}

main().catch((error) => {
  console.error(`db:migrate: ${error.message}`);
  process.exit(1);
});
