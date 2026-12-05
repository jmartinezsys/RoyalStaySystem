# RoyalStaySystem

Sistema de gestión hotelera (PMS) con panel web, API REST y MySQL.

## Estado actual

- Panel interno en JavaScript nativo servido por Express en `/app`.
- API Node.js/Express conectada a MySQL 8 mediante `mysql2`, con consultas parametrizadas, paginación y JWT con permisos por rol.
- Flujos implementados para clientes, personal, habitaciones, salones, reservas, check-in/check-out, servicios, inventario, mantenimiento y facturación.
- Esquema SQL base de 21 tablas. Migraciones agregan roles/permisos, configuración del hotel y auditoría; el total depende también de tablas auxiliares de ejecución.
- La auditoría se escribe de forma asíncrona desde una cola en memoria. Eventos que no han llegado a MySQL pueden perderse si el proceso se detiene abruptamente o la cola se llena.

## Inicio rápido

Requisitos: Node.js 18+, npm 9+ y MySQL 8. Desde la raíz:

```bash
cd backend
npm ci
cp .env.example .env
```

Edita `backend/.env`: completa las credenciales MySQL y define `JWT_SECRET` con una clave aleatoria de al menos 32 caracteres. Luego, desde `backend/`:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Abre `http://localhost:3000/app`. Crea el primer usuario gerente siguiendo [la guía de instalación](docs/manual/guia-instalacion.md#crear-el-primer-administrador). El seed antiguo incluye hashes de marcador; no son credenciales de acceso.

### Docker Compose

Desde la raíz del repositorio:

```bash
docker compose up --build
```

Compose aplica migraciones incrementales y un seed que no vuelve a cargar datos. Reiniciar el stack conserva la base existente. `--fresh` solo es una acción explícita para desarrollo y elimina todos los datos de la base indicada.

## Operación

La API y MySQL son la fuente de verdad. El panel no usa datos de demostración ni guarda registros de negocio en el navegador. La disponibilidad de habitaciones se comprueba por intervalo; consumos de productos generan movimientos de inventario; las facturas se calculan desde conceptos y una tasa configurable por administración.

Las migraciones crean permisos iniciales para gerencia, recepción, contabilidad y mantenimiento. Configura `impuesto_porcentaje` en el módulo **Configuración** antes de emitir facturas con impuesto distinto de cero.

## Repositorio

```text
backend/    API, acceso MySQL, migraciones, seed y pruebas
frontend/   panel web sin build ni dependencias de runtime
database/   esquema base, migraciones incrementales, datos y consultas SQL
docs/       guía, contrato API, arquitectura y diccionario de datos
```

## Verificación

Desde `backend/`: `npm test`, `npm run lint`, `npm run format:check` y `npm run build`. Las pruebas de integración con la base requieren MySQL de prueba configurado por variables `DB_*`.

## Documentación

- [Guía de instalación](docs/manual/guia-instalacion.md)
- [Contrato de API](docs/api/documentacion-api.md)
- [Diccionario de datos](docs/er/diccionario-datos.md)
- [Índice de documentación](docs/README.md)
- [Bitácora](docs/operacion/bitacora.md)
