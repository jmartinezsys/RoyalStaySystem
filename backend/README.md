# Backend - RoyalStaySystem

API REST de RoyalStaySystem. Usa Express y un pool MySQL `mysql2/promise`; el esquema base y sus migraciones viven en `../database/`.

## Ejecutar

Desde esta carpeta:

```bash
npm ci
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

Configura las variables `DB_*` y `JWT_SECRET` (mínimo 32 caracteres). El panel se sirve desde `http://localhost:3000/app`.

## Persistencia y migraciones

Los modelos usan SQL parametrizado y allowlists de columnas. Las listas tienen paginación (`limit` máximo 200). Las operaciones de reserva, estadía, inventario y factura usan transacciones. `db:migrate` aplica versiones pendientes y no elimina datos. `db:seed` se ejecuta una vez y evita duplicar un conjunto de datos existente.

`npm run db:migrate -- --fresh` reconstruye la base de datos y borra sus datos; solo funciona fuera de `NODE_ENV=production`. No se usa en el arranque normal.

## Pruebas y calidad

```bash
npm test
npm run lint
npm run format:check
npm run build
```

La API detallada y su matriz de permisos están en [documentación API](../docs/api/documentacion-api.md). El usuario gerente inicial se crea según la [guía de instalación](../docs/manual/guia-instalacion.md#crear-el-primer-administrador).
