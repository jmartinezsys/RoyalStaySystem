# RoyalStaySystem

> Plataforma de gestión hotelera para coordinar reservas, huéspedes, espacios y servicios desde un solo panel.

[![CI](https://github.com/jmartinezsys/RoyalStaySystem/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jmartinezsys/RoyalStaySystem/actions/workflows/ci.yml)
![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![MySQL 8](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![License MIT](https://img.shields.io/badge/Licencia-MIT-blue)

RoyalStaySystem es un PMS (Property Management System) pensado para apoyar la operación diaria de un hotel. El panel web consume una API REST y esta API es la única capa que consulta o modifica la base de datos MySQL.

## Índice

- [Visualizar el sistema](#visualizar-el-sistema)
- [Problema y objetivos](#problema-y-objetivos)
- [Qué hace el sistema](#qué-hace-el-sistema)
- [API, permisos y datos](#api-permisos-y-datos)
- [Arquitectura](#arquitectura)
- [Cómo ejecutar en local](#cómo-ejecutar-en-local)
- [Cómo probar](#cómo-probar)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Documentación](#documentación)
- [Estado y límites conocidos](#estado-y-límites-conocidos)

## Visualizar el sistema

**[Abrir el panel RoyalStaySystem](http://localhost:3000/app)**

El enlace funciona cuando el backend está iniciado en el equipo local. No hay una URL pública de producción configurada en este repositorio. Para acceder, inicia la aplicación con los pasos de [Cómo ejecutar en local](#cómo-ejecutar-en-local) y entra con una cuenta de empleado creada en la base de datos.

**Diagramas de arquitectura:** [contexto del sistema](docs/c4/contexto.md) · [contenedores](docs/c4/contenedores.md)

La API también ofrece una comprobación de salud en [http://localhost:3000/api/health](http://localhost:3000/api/health). Las funciones de negocio requieren iniciar sesión.

## Problema y objetivos

La operación de un hotel requiere coordinar huéspedes, habitaciones, espacios para eventos, personal, servicios, inventario y cobros. Mantener esos datos en registros separados dificulta revisar disponibilidad, atender una estadía y conocer los cargos asociados a una reserva.

**Objetivo general:** reunir esas tareas en una aplicación conectada a una fuente de datos compartida.

**Objetivos específicos:**

- Consultar y mantener los datos de huéspedes y personal.
- Administrar habitaciones y salones y comprobar su disponibilidad por fechas.
- Registrar reservas, check-in, consumos y check-out con reglas transaccionales.
- Controlar las existencias mediante movimientos de inventario.
- Emitir facturas con una tasa de impuesto configurable.
- Restringir cada operación según los permisos asignados al cargo del empleado.

**Usuarios:** personal de recepción, administración, contabilidad y mantenimiento, según los roles configurados.

## Qué hace el sistema

| Área                      | Funciones                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| Huéspedes y personal      | Consulta, creación y actualización de registros.                                            |
| Habitaciones y salones    | Gestión del estado, consulta de disponibilidad y asociación con reservas.                   |
| Reservas y estadías       | Creación con validación de conflictos, check-in, check-out y cancelación.                   |
| Servicios e inventario    | Administración de servicios, productos, existencias y movimientos de entrada/salida.        |
| Facturación               | Generación de facturas desde las habitaciones, salones y consumos de una estadía terminada. |
| Seguridad                 | Inicio de sesión JWT, contraseñas con bcrypt y autorización por permisos.                   |
| Configuración y auditoría | Tasa de impuesto configurable y consulta de eventos registrados por la API.                 |

**Flujo habitual:** crear una reserva → verificar disponibilidad → recibir al huésped → registrar consumos → finalizar la estadía → emitir la factura.

### Módulos de la API

| Recurso                       | Responsabilidad                                                         |
| ----------------------------- | ----------------------------------------------------------------------- |
| `clientes`                    | Datos de huéspedes y clientes del hotel.                                |
| `personal` y `seguridad`      | Empleados, inicio de sesión, usuarios, roles y permisos.                |
| `habitaciones` y `salones`    | Recursos reservables y sus estados operativos.                          |
| `reservas`                    | Disponibilidad, ocupación, check-in, check-out, cancelación y consumos. |
| `servicios` e `inventario`    | Catálogo de servicios, productos, stock y movimientos.                  |
| `mantenimiento`               | Casos asociados a una habitación o a un salón.                          |
| `facturacion` y `reportes`    | Emisión de facturas e indicadores operativos y financieros.             |
| `configuracion` y `auditoria` | Parámetros del hotel y lectura de eventos de API.                       |

Las rutas de consulta y modificación se publican bajo `/api/{recurso}`. Los flujos especiales de reservas, facturación e inventario están descritos en la [documentación de la API](docs/api/documentacion-api.md).

### Reglas principales

- Una reserva valida disponibilidad de habitaciones y salones en el intervalo solicitado y mantiene sus cambios en una transacción.
- El check-in crea una estadía y actualiza los estados operativos; el check-out finaliza la estadía y la reserva.
- Un consumo de producto registra su movimiento de salida; el trigger de MySQL mantiene el stock y las reglas impiden que quede negativo.
- Una factura se genera a partir de los cargos guardados en la reserva y requiere que la estadía esté terminada. El impuesto se calcula con `impuesto_porcentaje`.
- Los precios se guardan como importes monetarios en MySQL y los cálculos se hacen sobre datos persistidos, no sobre el navegador.

## API, permisos y datos

La API usa JSON y está disponible bajo `/api`. Las rutas de negocio requieren un token JWT y el permiso correspondiente; `GET /api/health` es público.

| Ruta local                                                | Función                                                                      | Acceso                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------- |
| `POST /api/auth/login`                                    | Iniciar sesión y recibir token/perfil.                                       | Público; credenciales de empleado. |
| `GET /api/auth/me`                                        | Consultar el perfil del token actual.                                        | JWT válido.                        |
| `GET /api/dashboard`                                      | Resumen operativo; los ingresos solo se incluyen con permiso de facturación. | JWT válido.                        |
| `GET /api/reservas/disponibilidad?entrada=...&salida=...` | Buscar habitaciones libres en un intervalo.                                  | Permiso de lectura de reservas.    |
| `POST /api/reservas/:id/checkin` y `/checkout`            | Iniciar o finalizar una estadía.                                             | Permiso `reservas:create`.         |
| `POST /api/reservas/:id/consumos`                         | Registrar servicios o productos durante la estadía.                          | Permiso `reservas:create`.         |
| `POST /api/inventario/movimientos`                        | Registrar entrada o salida de stock.                                         | Permiso `inventario:create`.       |
| `POST /api/facturacion`                                   | Emitir factura de una reserva finalizada.                                    | Permiso de creación de facturas.   |

Las colecciones admiten paginación y, cuando aplica, filtros y ordenamiento por campos permitidos. El contrato completo, los cuerpos JSON y los códigos de error están en la [documentación de la API](docs/api/documentacion-api.md).

### Roles iniciales

La migración crea estos roles y un conjunto inicial de permisos:

| Rol             | Alcance inicial                                                                              |
| --------------- | -------------------------------------------------------------------------------------------- |
| `administrador` | Administración completa de módulos, usuarios, roles y configuración.                         |
| `recepcion`     | Clientes, reservas y estadías; lectura de habitaciones/servicios y creación de facturas.     |
| `contabilidad`  | Facturación e informes; lectura de clientes y reservas.                                      |
| `mantenimiento` | Registra y actualiza trabajos de mantenimiento; consulta habitaciones, salones e inventario. |
| `auditoria`     | Lectura de eventos de auditoría.                                                             |

La migración relaciona Gerente, Recepcionista, Contador y Mantenimiento con sus roles. Los permisos se pueden ajustar desde **Roles y permisos**; se aplican al volver a iniciar sesión.

### Datos que administra

El esquema de negocio base tiene 21 tablas: catálogos, `cliente`, `empleado`, `usuario`, `habitacion`, `salon`, `reserva`, sus asociaciones con habitaciones y salones, `estadia`, `servicio`, `inventario`, `consumo`, `movimiento`, `mantenimiento`, `factura` y `detalle_factura`. La migración de plataforma agrega `rol`, `permiso`, `rol_permiso`, `cargo_rol`, `configuracion_sistema` y `auditoria_evento`.

El [diccionario de datos](docs/er/diccionario-datos.md) describe los campos y relaciones. Los datos de catálogo y de ejemplo están en [datos iniciales](docs/er/datos-iniciales.md) y el [script seed](database/seeds/PoblarBD_database.sql).

## Arquitectura

```mermaid
flowchart LR
    Staff[Personal del hotel] --> Web[Panel web<br/>HTML, CSS y JavaScript]
    Web -->|HTTP + JWT| API[API REST<br/>Node.js y Express]
    API -->|mysql2| DB[(MySQL 8)]
```

| Componente    | Tecnología                     | Responsabilidad                                                                  |
| ------------- | ------------------------------ | -------------------------------------------------------------------------------- |
| Panel web     | HTML, CSS y JavaScript nativo  | Formularios, navegación por permisos y consumo de la API.                        |
| Backend       | Node.js 24, Express y `mysql2` | Autenticación, reglas del hotel y operaciones SQL parametrizadas.                |
| Base de datos | MySQL 8                        | Datos operativos, relaciones, restricciones y trigger de inventario.             |
| Migraciones   | SQL versionado                 | Roles, permisos, configuración, auditoría e índices adicionales al esquema base. |

El navegador carga el panel desde `/app` y llama a la API del mismo origen en `/api`; no accede directamente a MySQL. El backend usa un pool de conexiones configurable (`DB_POOL_SIZE`, `DB_QUEUE_LIMIT`), listas paginadas y consultas parametrizadas. Las migraciones son incrementales y el arranque normal no reconstruye una base existente.

La autenticación utiliza JWT Bearer y contraseñas bcrypt. Los permisos se asignan a roles y cargos; la API vuelve a comprobar esos permisos en cada ruta protegida. La bitácora se encola en memoria y se inserta de forma asíncrona para acortar el tiempo de respuesta: si el proceso cae o la cola se llena, puede perder eventos que aún no se hayan guardado. Revisa los [diagramas C4](docs/c4/contexto.md) y la [guía de arquitectura](docs/arquitectura/backend-frontend.md) para más detalle.

## Cómo ejecutar en local

**Requisitos:** Node.js 24, npm y MySQL 8.0. También puedes usar Docker Compose.

1. Instala las dependencias y crea la configuración local:

   ```powershell
   Set-Location .\backend
   npm ci
   Copy-Item .env.example .env
   ```

2. Edita `backend/.env`. Configura `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `JWT_SECRET`; este último debe ser aleatorio y tener al menos 32 caracteres.

3. Prepara la base e inicia la API:

   ```powershell
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

4. Abre el [panel web](http://localhost:3000/app) e inicia sesión con una cuenta de empleado válida.

### Primer administrador

La cuenta administradora se crea de forma local; no hay una contraseña compartida por defecto. Sigue el procedimiento de [crear el primer administrador](docs/manual/guia-instalacion.md#crear-el-primer-administrador). Las contraseñas tienen mínimo 12 caracteres y se guardan con bcrypt.

### Ejecutar con Docker Compose

Desde la raíz del repositorio:

```powershell
docker compose up --build
```

El panel queda en [http://localhost:3000/app](http://localhost:3000/app). Compose aplica migraciones incrementales y conserva la base en el volumen de MySQL al reiniciar.

## Cómo probar

Desde `backend/`:

```powershell
npm test
npm run lint
npm run format:check
npm run build
```

Las pruebas que usan la base de datos requieren una instancia MySQL de prueba configurada con variables `DB_*`. El comando `db:migrate -- --fresh` elimina la base indicada; úsalo solo en una base desechable.

Las pruebas están organizadas en `backend/tests/unit`, `backend/tests/integration` y `backend/tests/e2e`. El workflow de GitHub Actions instala dependencias, prepara MySQL de prueba, aplica migraciones y ejecuta verificaciones de calidad.

## Estructura del repositorio

```text
RoyalStaySystem/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml           Formulario para reportar errores
│   │   └── feature_request.yml      Formulario para proponer mejoras
│   └── workflows/
│       ├── ci.yml                   CI en push y pull request
│       └── quality-gate.yml         Validaciones de pull request
├── backend/
│   ├── .dockerignore               Archivos excluidos del contexto Docker
│   ├── .env.example                Plantilla de variables locales
│   ├── .eslintrc.json              Reglas de lint
│   ├── .prettierrc                 Reglas de formato
│   ├── config/database.js           Pool y acceso a MySQL
│   ├── jest.config.js              Configuración de pruebas
│   ├── middleware/
│   │   ├── auth.js                  JWT y permisos
│   │   ├── audit.js                 Auditoría HTTP asíncrona
│   │   └── errorHandler.js          Errores HTTP y SQL
│   ├── routes/
│   │   ├── index.js                 Montaje de recursos API
│   │   └── catalogos.js             Catálogos para formularios
│   ├── scripts/
│   │   ├── create-admin.js          Alta local del primer administrador
│   │   ├── db-migrate.js            Entrada del runner de migraciones
│   │   ├── db-seed.js               Carga única de datos de ejemplo
│   │   ├── migration-runner.js      Migraciones base e incrementales
│   │   └── sql-runner.js            Ejecución de scripts SQL
│   ├── src/
│   │   ├── auditoria/               controllers, models, routes, services
│   │   ├── clientes/                controllers, models, routes, services
│   │   ├── configuracion/           controllers, models, routes, services
│   │   ├── facturacion/             controllers, models, routes, services
│   │   ├── habitaciones/            controllers, models, routes, services
│   │   ├── inventario/              controllers, models, routes, services
│   │   ├── mantenimiento/           controllers, models, routes, services
│   │   ├── personal/                controllers, models, routes, services
│   │   ├── reportes/                controllers, models, routes, services
│   │   ├── reservas/                controllers, models, routes, services
│   │   ├── salones/                 controllers, models, routes, services
│   │   ├── seguridad/               controllers, models, routes, services y auth JWT
│   │   ├── servicios/               controllers, models, routes, services
│   │   └── compartido/              CRUD común y modelo SQL paginado
│   ├── tests/
│   │   ├── unit/crud.test.js
│   │   ├── integration/health.test.js
│   │   └── e2e/api.test.js
│   ├── app.js                       Configuración de Express y frontend estático
│   ├── server.js                    Inicio y cierre ordenado del servidor
│   ├── Dockerfile                   Imagen de producción
│   ├── Dockerfile.dev               Imagen de desarrollo
│   ├── README.md                    Instrucciones del backend
│   ├── package.json                 Scripts y dependencias
│   └── package-lock.json            Versiones reproducibles de dependencias
├── database/
│   ├── scripts/database.sql         Esquema hotelero base de 21 tablas
│   ├── migrations/                  001_access_audit_settings.sql
│   ├── seeds/PoblarBD_database.sql  Datos iniciales/de ejemplo
│   └── consultas/ConsultasBD_database.sql
├── docs/
│   ├── api/documentacion-api.md     Endpoints, permisos y ejemplos
│   ├── arquitectura/backend-frontend.md
│   ├── c4/                          contexto.md y contenedores.md
│   ├── er/                          diccionario-datos.md y datos-iniciales.md
│   ├── manual/                      guia-instalacion.md y manual-usuario.md
│   ├── operacion/bitacora.md        Cambios y verificaciones registradas
│   ├── planificacion/               alcance.md y convenciones.md
│   ├── consultas-sql.md
│   └── README.md                    Índice de documentación
├── frontend/
│   ├── .gitignore                   Exclusiones locales del frontend
│   ├── public/
│   │   ├── index.html               Shell del panel
│   │   ├── login.html               Vista de acceso heredada
│   │   └── clientes.html            Vista de clientes heredada
│   ├── src/
│   │   ├── css/styles.css
│   │   └── js/
│   │       ├── api.js               Cliente HTTP/API y sesión
│   │       ├── app.js               Vistas, formularios y navegación
│   │       └── clientes.js          Lógica de la vista heredada
│   └── README.md
├── .gitignore                       Archivos y secretos locales excluidos
├── docker-compose.yml               Aplicación y MySQL para desarrollo
├── docker-compose.ci.yml            Stack de prueba local/CI
└── README.md
```

Cada módulo de `backend/src/` contiene `controllers/`, `models/`, `routes/` y `services/`; las rutas reutilizan piezas de `compartido/crud/`. En `seguridad/`, `controllers/auth.js` y `routes/auth.js` implementan inicio de sesión y perfil. Los `.gitkeep` conservan carpetas de módulos en Git. El panel no tiene compilación ni dependencias de runtime.

## Documentación

- [Guía de instalación](docs/manual/guia-instalacion.md)
- [Manual de usuario](docs/manual/manual-usuario.md)
- [Documentación de la API](docs/api/documentacion-api.md)
- [Arquitectura backend/frontend](docs/arquitectura/backend-frontend.md)
- [C4 — Contexto del sistema](docs/c4/contexto.md)
- [C4 — Contenedores](docs/c4/contenedores.md)
- [Diccionario de datos](docs/er/diccionario-datos.md)
- [Bitácora de ejecución](docs/operacion/bitacora.md)
- [Índice de documentación](docs/README.md)

## Estado y límites conocidos

- La tasa `impuesto_porcentaje` comienza en `0` y se configura desde el panel.
- La auditoría se inserta de forma asíncrona desde una cola acotada en memoria; ante una interrupción abrupta o saturación pueden perderse eventos aún no guardados en MySQL.
- El seed conserva usuarios de ejemplo antiguos con hashes de marcador; crea un administrador con la guía antes de iniciar sesión.
