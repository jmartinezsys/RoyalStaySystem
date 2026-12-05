# RoyalStaySystem

> Sistema de gestión hotelera (PMS) con panel web, API REST y MySQL.

[![CI](https://github.com/jmartinezsys/RoyalStaySystem/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jmartinezsys/RoyalStaySystem/actions/workflows/ci.yml)

RoyalStaySystem centraliza la operación diaria del hotel: huéspedes, habitaciones, salones,
reservas, estadías, servicios, inventario, mantenimiento y facturación. El navegador usa la API;
la aplicación no se conecta directamente a MySQL.

## Índice

- [Qué ofrece el sistema](#qué-ofrece-el-sistema)
- [Arquitectura](#arquitectura)
- [Requisitos](#requisitos)
- [Cómo ejecutar en local](#cómo-ejecutar-en-local)
- [Crear el primer administrador](#crear-el-primer-administrador)
- [Cómo probar](#cómo-probar)
- [Pipeline](#pipeline)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Documentación](#documentación)
- [Estado y límites conocidos](#estado-y-límites-conocidos)

## Qué ofrece el sistema

- Panel web adaptable, servido por el backend en `/app`.
- Inicio de sesión JWT y permisos por rol asignados a cargos.
- Gestión de clientes, personal, habitaciones, salones, servicios e inventario.
- Reservas con validación transaccional de disponibilidad, check-in, check-out y cancelación.
- Registro de consumos y movimientos de inventario con actualización de stock.
- Facturación calculada desde las habitaciones, salones y consumos de una estadía terminada.
- Configuración de la tasa de impuesto y consulta paginada de auditoría.

## Arquitectura

| Componente    | Tecnología                     | Responsabilidad                                          |
| ------------- | ------------------------------ | -------------------------------------------------------- |
| Panel         | HTML, CSS y JavaScript nativo  | Interfaz del personal y cliente HTTP de la API           |
| API           | Node.js 24, Express y `mysql2` | Autenticación, permisos, reglas del hotel y persistencia |
| Base de datos | MySQL 8                        | Esquema hotelero, restricciones y trigger de inventario  |
| Migraciones   | SQL versionado                 | Roles, permisos, configuración, auditoría e índices      |

El esquema base del proyecto tiene 21 tablas. La API añade tablas de plataforma mediante
migraciones incrementales, sin reconstruir la base en los arranques normales. Para más detalles,
consulta la [guía de arquitectura](docs/arquitectura/backend-frontend.md).

## Requisitos

- Node.js 24 y npm.
- MySQL 8.0 para ejecutar el sistema completo.
- Docker Compose opcional.

## Cómo ejecutar en local

Desde la raíz del repositorio:

```powershell
Set-Location .\backend
npm ci
Copy-Item .env.example .env
```

Edita `backend/.env` y configura las credenciales MySQL y `JWT_SECRET` con un valor aleatorio de al
menos 32 caracteres. Luego ejecuta desde `backend/`:

```powershell
npm run db:migrate
npm run db:seed
npm run dev
```

Abre [http://localhost:3000/app](http://localhost:3000/app). La salud pública de la API está en
`http://localhost:3000/api/health`.

### Docker Compose

Desde la raíz:

```powershell
docker compose up --build
```

Compose aplica migraciones incrementales y el seed de ejemplo solo cuando corresponde. El volumen
de MySQL conserva los datos al reiniciar; el modo `--fresh`, que elimina la base seleccionada, solo
se ejecuta de manera explícita para desarrollo o CI.

## Crear el primer administrador

El usuario inicial se crea localmente después de las migraciones. La herramienta documentada en la
[guía de instalación](docs/manual/guia-instalacion.md#crear-el-primer-administrador) solicita una
contraseña segura, la guarda con bcrypt y no la incluye en el repositorio. El usuario puede ser
`jorgeamartinez@royalstaysystem.co`; se asocia al cargo Gerente.

## Cómo probar

Desde `backend/`:

```powershell
npm test
npm run lint
npm run format:check
npm run build
```

Las pruebas de base de datos requieren una instancia MySQL de prueba configurada con variables
`DB_*`. Nunca apuntes las pruebas que usan `--fresh` a una base con datos que quieras conservar.

## Pipeline

El workflow [CI/CD](.github/workflows/ci.yml) se ejecuta en pushes y pull requests a `main` y
`develop`. Valida lint y formato, prepara MySQL, aplica migraciones, ejecuta pruebas, revisa
dependencias y crea el artefacto de build. El workflow [Quality Gate](.github/workflows/quality-gate.yml)
repite lint, pruebas, formato y build en pull requests.

## Estructura del repositorio

```text
backend/    API, acceso MySQL, autenticación, migraciones y pruebas
frontend/   panel web sin framework ni build de producción
database/   esquema base, migraciones incrementales, datos semilla y consultas
docs/       guía de instalación, API, arquitectura, operación y diccionario de datos
```

## Documentación

- [Guía de instalación](docs/manual/guia-instalacion.md)
- [Manual de usuario](docs/manual/manual-usuario.md)
- [Contrato de API](docs/api/documentacion-api.md)
- [Arquitectura backend/frontend](docs/arquitectura/backend-frontend.md)
- [Diccionario de datos](docs/er/diccionario-datos.md)
- [Bitácora de ejecución](docs/operacion/bitacora.md)
- [Índice de documentación](docs/README.md)

## Estado y límites conocidos

- La auditoría se escribe de forma asíncrona desde una cola acotada en memoria; una interrupción
  abrupta o saturación puede descartar eventos aún no persistidos.
- La facturación usa la tasa `impuesto_porcentaje`, cuyo valor inicial es `0`; el hotel debe
  configurarla según sus necesidades.
- El seed antiguo puede contener usuarios de ejemplo con hashes de marcador, que no sirven para
  iniciar sesión. Crea el primer administrador mediante el procedimiento documentado.
