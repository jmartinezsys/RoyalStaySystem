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

El esquema SQL base contiene 21 tablas. Las migraciones agregan tablas de plataforma sin borrar ni reconstruir bases existentes durante el arranque normal. Revisa la [guía de arquitectura](docs/arquitectura/backend-frontend.md) y el [diccionario de datos](docs/er/diccionario-datos.md) para conocer el modelo.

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

## Estructura del repositorio

```text
backend/    API REST, autenticación, acceso MySQL, migraciones y pruebas
frontend/   panel web y cliente JavaScript de la API
database/   esquema base, migraciones incrementales, datos semilla y consultas SQL
docs/       guías de uso, API, arquitectura y modelo de datos
```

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
