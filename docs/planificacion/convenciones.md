# Convenciones del Proyecto

Estandares tecnicos y de codigo aplicados en el desarrollo de RoyalStaySystem.

## Tabla de Contenidos

- [Estructura de Carpetas](#estructura-de-carpetas)
- [Patron de Codigo](#patron-de-codigo)
- [Nomenclatura](#nomenclatura)
- [Convenciones de Base de Datos](#convenciones-de-base-de-datos)
- [Convenciones de API](#convenciones-de-api)
- [Pipeline CI/CD](#pipeline-cicd)
- [Docker y Despliegue](#docker-y-despliegue)
- [Estrategia de Ramas](#estrategia-de-ramas)

---

## Estructura de Carpetas

| Carpeta                              | Descripcion                                       |
| ------------------------------------ | ------------------------------------------------- |
| `backend/`                           | Aplicacion API (Node.js + Express)                |
| `backend/src/`                       | Codigo fuente de la aplicacion                    |
| `backend/src/{dominio}/`             | Modulos por dominio del negocio                   |
| `backend/src/{dominio}/routes/`      | Rutas Express                                     |
| `backend/src/{dominio}/controllers/` | Controladores HTTP                                |
| `backend/src/{dominio}/models/`      | Modelos de datos / queries                        |
| `backend/src/{dominio}/services/`    | Logica de negocio                                 |
| `backend/config/`                    | Configuracion de base de datos                    |
| `backend/middleware/`                | Middleware de Express (auth, errores)             |
| `backend/routes/`                    | Rutas globales y registrador                      |
| `backend/scripts/`                   | Runners db-migrate y db-seed                      |
| `backend/tests/`                     | Pruebas unitarias, integracion y e2e              |
| `frontend/`                          | Interfaz web estatica (HTML + CSS + JS)           |
| `database/`                          | Modelo compartido: scripts, seeds y consultas SQL |
| `docs/`                              | Documentacion del proyecto                        |

---

## Patron de Codigo

Cada dominio sigue el patron de capas:

```
Routes → Controller → Service → Model → Database
```

- **Routes**: definicion de endpoints.
- **Controller**: manejo de solicitudes HTTP y respuestas.
- **Service**: logica de negocio reutilizable.
- **Model**: consultas y acceso a datos.
- **Database**: conexion y configuracion de MySQL.

---

## Nomenclatura

| Elemento    | Convencion        | Ejemplo                |
| ----------- | ----------------- | ---------------------- |
| Archivos    | camelCase.js      | `clienteController.js` |
| Variables   | camelCase         | `idCliente`            |
| Funciones   | camelCase         | `crearCliente()`       |
| Constantes  | UPPER_SNAKE_CASE  | `JWT_SECRET`           |
| Clases      | PascalCase        | `ClienteService`       |
| Tablas BD   | snake_case plural | `reserva_habitacion`   |
| Columnas BD | snake_case        | `fecha_entrada`        |

---

## Convenciones de Base de Datos

- Tablas en `snake_case` plural (`reserva_habitacion`, `tipo_documento`).
- Claves primarias: `id_{tabla}`.
- Claves foraneas: `id_{tabla_referenciada}`.
- Columnas de auditoria: `created_at`, `updated_at`.
- Estados validados con check constraints.
- Nombres de restricciones: `{tabla}_{campo}_ck` / `{tabla}_{campo}_fk` / `{tabla}_pk`.

La base de datos `bd_hotel_system_pms` esta normalizada con 21 tablas organizadas en cinco areas: referencia, negocio, transaccional, financiera y operativa.

---

## Convenciones de API

- Base URL: `/api/{recurso}`.
- Metodos HTTP: GET, POST, PUT, DELETE.
- Respuestas: `{ success: bool, data: any, message: string }`.
- Codigos de estado: 200, 201, 400, 401, 403, 404, 500.
- Autenticacion con tokens JWT en la cabecera `Authorization: Bearer <token>`.

---

## Pipeline CI/CD

El pipeline se ejecuta automaticamente en cada push/PR:

1. **Lint** → Validar calidad de codigo (ESLint + Prettier).
2. **Test** → Ejecutar tests unitarios, integracion y e2e **con BD real** (migracion + seed previos).
3. **Security** → Auditoria de dependencias de produccion (`npm audit --omit=dev`) y secretos (TruffleHog fijado a una version publicada).
4. **Build** → Validar build listo para produccion (`npm run build`).
5. **Notify** → Reportar resultados.

Configuracion en `.github/workflows/ci.yml` y `.github/workflows/quality-gate.yml`.

### Detalles por job

| Job        | Descripcion            | BD                                                       | Notas                                                          |
| ---------- | ---------------------- | -------------------------------------------------------- | -------------------------------------------------------------- |
| `lint`     | ESLint + Prettier      | No                                                       | Solo sintaxis                                                  |
| `test`     | Unit + Integration     | Si (MySQL service con consulta `SELECT 1`)               | Comprueba conexión SQL, aplica migración y seed antes de tests |
| `e2e`      | End-to-end HTTP        | Si (MySQL service con healthcheck y consulta `SELECT 1`) | Levanta servidor real y comprueba conexión SQL antes de migrar |
| `security` | npm audit + TruffleHog | No                                                       | Audita dependencias productivas y escanea `backend/`           |
| `build`    | Produccion artifact    | No                                                       | Solo `main`, copia `backend/` + `database/`                    |

---

## Docker y Despliegue

### Imagenes

| Dockerfile               | Uso             | Dependencias                         |
| ------------------------ | --------------- | ------------------------------------ |
| `backend/Dockerfile`     | Produccion      | Solo `npm ci --production`           |
| `backend/Dockerfile.dev` | Desarrollo / CI | `npm ci` (todas) + copia `database/` |

### Compose

| Archivo                 | Proposito         | Comando principal                     |
| ----------------------- | ----------------- | ------------------------------------- |
| `docker-compose.yml`    | Desarrollo local  | `db:migrate && db:seed && dev`        |
| `docker-compose.ci.yml` | Pipeline CI local | `db:migrate --fresh && db:seed && ci` |

### Variables de entorno clave

| Variable      | Desarrollo                                                         | CI                       | Produccion                         |
| ------------- | ------------------------------------------------------------------ | ------------------------ | ---------------------------------- |
| `DB_HOST`     | `db` (service name)                                                | `db`                     | Host real                          |
| `DB_PASSWORD` | `${DB_PASSWORD:-}` (vacío permitido solo en Compose de desarrollo) | `''`                     | Secreto real                       |
| `JWT_SECRET`  | `${JWT_SECRET:-development-only-change-this-secret-32chars}`       | `test-secret-key-for-ci` | Secreto aleatorio (32+ caracteres) |
| `NODE_ENV`    | `development`                                                      | `test`                   | `production`                       |

### Healthchecks

- **MySQL Compose**: `mysqladmin ping` cada 10s, timeout 5s, 10 reintentos.
- **App**: `wget http://localhost:3000/` cada 30s, timeout 3s; 3 reintentos en producción y 5 en desarrollo.

---

## Estrategia de Ramas

- `main` → Codigo production-ready.
- `develop` → Desarrollo activo.
- `feature/*` → Nuevas funcionalidades.
- `hotfix/*` → Correcciones urgentes.

---

## Vinculos Relacionados

- [Alcance del Proyecto](alcance.md)
- [README principal](../../README.md)
