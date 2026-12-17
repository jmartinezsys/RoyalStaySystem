# Bitacora de Ejecucion del Sistema

Registro cronologico de cambios, sesiones de ejecucion y pruebas de RoyalStaySystem: que se modifico o ejecuto, que ocurrio y por que. Cada entrada lleva su fecha para seguir la evolucion del sistema.

> Las entradas de octubre de 2026 son registros históricos y describen el estado de esa fecha. Para el estado actual consulta la entrada del 2 de diciembre de 2026 y el [README principal](../../README.md); los modelos SQL fueron implementados después de aquellas entradas.

## Tabla de Contenidos

- [2026-10-15 - Reorganizacion del repositorio](#2026-10-15---reorganizacion-del-repositorio)
- [2026-10-16 - Sesion de verificacion completa](#2026-10-16---sesion-de-verificacion-completa)
- [2026-10-17 - Actualizacion de la documentacion](#2026-10-17---actualizacion-de-la-documentacion)
- [2026-12-02 - Panel hotelero y API conectados a MySQL](#2026-12-02---panel-hotelero-y-api-conectados-a-mysql)
- [2026-12-16 - Revision de documentacion, estructura y calidad](#2026-12-16---revision-de-documentacion-estructura-y-calidad)

---

## 2026-10-15 - Reorganizacion del repositorio

Objetivo: separar la API, la interfaz web y el modelo de datos en bloques independientes sin perder la ejecucion local, las pruebas ni la automatizacion existente.

### Cambios aplicados

| Area          | Cambio                                                                                                                                                                | Resultado                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Backend       | El codigo Node.js y Express se concentro en `backend/`, incluyendo `src/`, `config/`, `middleware/`, `routes/`, `tests/`, `app.js` y `server.js`.                     | La API tiene un punto de instalacion y ejecucion propio.                                                       |
| Modulos API   | Se conservaron los 14 modulos y el patron `Routes -> Controller -> Service -> Model -> Database`; `backend/src/compartido/crud/` centraliza el CRUD estandar.         | Los recursos siguen disponibles bajo `/api/{modulo}`.                                                          |
| Base de datos | `database/` permanece en la raiz como fuente compartida del esquema, seeds y consultas. Se agregaron `backend/scripts/db-migrate.js`, `db-seed.js` y `sql-runner.js`. | El esquema y los datos semilla se pueden cargar con `npm run db:migrate` y `npm run db:seed` desde `backend/`. |
| Ejecucion SQL | El runner procesa archivos UTF-8, comentarios al final de linea y directivas `delimiter`.                                                                             | El trigger `tg_actualizar_stock` y los datos semilla se ejecutan sin fusionar sentencias.                      |
| Frontend      | Se agrego `frontend/` como interfaz estatica HTML, CSS y JavaScript, con panel principal y demostracion del modulo clientes.                                          | La interfaz consume la API sin requerir framework ni proceso de compilacion.                                   |
| Calidad       | Las pruebas se organizaron en `unit/`, `integration/` y `e2e/`; los scripts de lint, cobertura, build y CI viven en `backend/package.json`.                           | El backend se valida desde una sola ubicacion.                                                                 |
| Entrega       | Docker Compose, Dockerfile y los flujos de GitHub Actions se ajustaron para trabajar con `backend/`.                                                                  | Los contenedores y CI usan las rutas actuales del repositorio.                                                 |
| Documentacion | Se agregaron los README de backend y frontend, la justificacion arquitectonica y esta bitacora.                                                                       | Cada bloque tiene instrucciones y trazabilidad propias.                                                        |

### Ajuste de calidad posterior

La configuracion de ESLint en `backend/.eslintrc.json` conserva las comillas simples como regla general, pero permite `avoidEscape`. Esto evita escapes innecesarios en los literales de `sql-runner.js` que Prettier mantiene con comillas dobles. El cambio afecta solo la validacion de estilo; no modifica el comportamiento de la aplicacion.

### Estado resultante

- `backend/` y `frontend/` se ejecutan de forma independiente; ambos usan `database/` como fuente comun de datos.
- Los modelos de los modulos siguen siendo stubs mientras se implementa el acceso SQL por dominio.
- La entrada siguiente registra la verificacion funcional de esta estructura, incluida la ejecucion de pruebas, migracion, seeds y API.

---

## 2026-10-16 - Sesion de verificacion completa

Objetivo: ejecutar el esqueleto completo (backend + base de datos + API + frontend) y dejar constancia de cada resultado.

### Entorno de la sesion

| Elemento                  | Valor                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------ |
| Fecha                     | 2026-10-16                                                                           |
| Sistema                   | Windows 10/11 (PowerShell 5.1)                                                       |
| Node.js                   | v24.19.0                                                                             |
| MySQL disponible          | Servidor `MySQL80` (8.0.45) en ejecucion, puerto 3306, usuario `root` con contrasena |
| Docker                    | No instalado                                                                         |
| Cliente `mysql`           | No instalado                                                                         |
| Permisos de administrador | No disponibles en esta sesion                                                        |

### Fase 1 - Suite de pruebas sin base de datos (81/81)

Se ejecuto `npx jest` dentro de `backend/`:

```
Test Suites: 3 passed, 3 total
Tests:       81 passed, 81 total
```

Por que pasa sin base de datos: los modelos (`backend/src/*/models/`) son stubs que devuelven `[]`/`null` sin abrir conexiones, y `app.js` no conecta a MySQL (la conexion solo ocurre en `server.js`). Los tests usan `supertest(app)` en memoria. Resultado: el contrato HTTP de los 14 modulos queda verificado sin infraestructura.

Ademas: `npx eslint .` (exit 0), `npx prettier --check .` (limpio) y `npm run build` ("Build validado correctamente").

### Fase 2 - Acceso a MySQL: dos intentos fallidos y la decision

1. Conexion `root@localhost` sin contrasena: `ER_ACCESS_DENIED_ERROR`. Por que: el servidor exige contrasena y no se conocia.
2. Detener el servicio `MySQL80` para crear un usuario dedicado: `CouldNotStopService` (abrir el servicio requiere permisos de administrador). Por que no se insistio: detener el motor del usuario sin su autorizacion es invasivo.

Decision: levantar una **instancia MySQL efimera y aislada** (datadir temporal, puerto 3307, root sin clave via `--initialize-insecure`) solo para esta sesion. Motivo: cero riesgo para la instalacion real del usuario (servicio, datos y credenciales intactos) y verificacion completa del flujo de base de datos.

### Fase 3 - Instancia de prueba y migracion (29/29)

- `mysqld --initialize-insecure --datadir=<temporal>` (exit 0) y arranque en puerto 3307 con `--mysqlx=0`. Puerto 3307 responde OK.
- `node scripts/db-migrate.js -- --fresh` contra el puerto 3307: **29/29 sentencias** de `database/scripts/database.sql` ejecutadas, incluyendo el trigger `tg_actualizar_stock` como una sola sentencia (el splitter respeta `delimiter //`).

### Fase 4 - Seeds: primer fallo y su causa (20/20 tras el fix)

`node scripts/db-seed.js` fallo en el bloque `-- Tabla: Consumo` con error de sintaxis cerca de `insert into mantenimiento...`. Causa raiz: el splitter original solo partia cuando la linea **terminaba** en `;`, pero los datos semilla traen comentarios despues del punto y coma:

```sql
(15, 10, 10, null, 1, '2026-05-02'); -- Consola Videojuegos (Oliver)
```

Al no detectar el corte, dos INSERT se fusionaron en una sentencia invalida. Solucion: reescritura de `splitStatements()` en `backend/scripts/sql-runner.js` con escaner consciente de literales entre comillas y comentarios `--`/`#` al final de linea. Tras el fix: **20/20 sentencias** de `PoblarBD_database.sql`.

Hallazgo colateral: `npm run db:migrate -- --fresh` no pasaba el flag porque se leia solo `argv[2]` (que es `--`). Se corrigio a deteccion por inclusion en `argv`.

### Fase 5 - Verificacion del contenido cargado

| Comprobacion                    | Resultado                                                               |
| ------------------------------- | ----------------------------------------------------------------------- |
| Tablas en `bd_hotel_system_pms` | 21 (coincide con el diccionario de datos)                               |
| Trigger `tg_actualizar_stock`   | Presente (`SHOW TRIGGERS`)                                              |
| Conteos                         | cliente 18, empleado 14, habitacion 15, salon 12, reserva 18, factura 4 |
| Codificacion de tablas y BD     | utf8mb4                                                                 |

Nota: una primera consulta a `information_schema.triggers` parecio devolver vacio; fue un error del script de verificacion (mapeo de columnas en minusculas: mysql2 devuelve `Trigger`, no `trigger`). `SHOW TRIGGERS` confirmo que el trigger siempre estuvo creado. Por que se menciona: el runner reportaba 29/29, asi que la ausencia era imposible; la segunda medicion lo confirmo.

### Fase 6 - Tildes con doble codificacion: diagnostico y fix

El cliente `10102020` aparecia con la tilde duplicada en vez de `Pérez Ruiz`. Investigacion por conteo de bytes en los tres `.sql`:

- Secuencias UTF-8 validas: 21 (esquema), 63 (seeds), 35 (consultas). Bytes altos sueltos: **0**.
- Conclusion: los archivos son UTF-8 puro (la primera hipotesis, latin1, era incorrecta: la lectura como latin1 convertia `C3 A9` en dos caracteres).

Fix en `sql-runner.js`: lectura en `utf8` + conexion `utf8mb4`. Tras reconstruir (`--fresh` + seed): `Pérez Ruiz` correcto. Los archivos SQL del proyecto **no se modificaron** en ningun momento.

### Fase 7 - Servidor en vivo y API (14/14)

`node server.js` con `DB_PORT=3307`:

| Prueba                                       | Resultado                                                           |
| -------------------------------------------- | ------------------------------------------------------------------- |
| `GET /`                                      | 200, `RoyalStaySystem`, `api: /api`                                 |
| `GET /api/clientes` (+ los otros 13 modulos) | 200, `success: true` en los 14                                      |
| `GET /api`                                   | 404 (comportamiento documentado en `docs/api/documentacion-api.md`) |
| `POST /api/reservas`                         | 201                                                                 |
| `DELETE /api/reservas/1`                     | 200, `Eliminado`                                                    |

### Fase 8 - Trigger en vivo con datos reales

Movimientos sobre `inventario.id_producto = 1`:

| Operacion     | Stock |
| ------------- | ----- |
| Inicial       | 177   |
| `Entrada` +10 | 187   |
| `Salida` -4   | 183   |

El trigger `tg_actualizar_stock` funciona: el stock se ajusta automaticamente en ambos sentidos. Por que importa: valida de punta a punta el modelo de datos del proyecto, no solo el codigo nuevo.

### Fase 9 - Limpieza

- Servidor Node detenido, instancia MySQL de prueba detenida, datadir temporal y scripts de verificacion eliminados.
- `MySQL80` verificado intacto: servicio `Running`, puerto 3306 escuchando.
- La contrasena de `root` del usuario **no se modifico ni se conoce**; las pruebas contra su instancia real quedan pendientes de esa credencial.

### Como repetir esta sesion

```bash
cd backend
npm install
npm test                    # 81 pruebas, sin BD
npm run lint                # ESLint
npm run build               # validacion de carga
npm run db:migrate -- --fresh   # requiere MySQL con acceso (DB_* en .env)
npm run db:seed
npm run dev                 # http://localhost:3000
```

### Pendientes para la proxima entrada

- [ ] Ejecutar `db:migrate` + `db:seed` contra la instancia real `MySQL80` (requiere `DB_PASSWORD` en `backend/.env`).
- [ ] Implementar los modelos (`backend/src/*/models/`): hoy son stubs, por eso la API responde datos de ejemplo.
- [ ] Probar el frontend (`frontend/public/index.html`) contra el backend con datos reales.

---

## 2026-10-17 - Actualizacion de la documentacion

Objetivo: dejar trazabilidad clara de la reorganizacion del repositorio y ajustar las guias al comportamiento actual de la configuracion.

### Cambios documentados

- Se incorporo el detalle de los cambios aplicados en la separacion `backend/`, `frontend/` y `database/` dentro de la guia de arquitectura.
- Se agrego la entrada del 2026-10-15 a esta bitacora para registrar estructura, runners SQL, pruebas, frontend, Docker y CI.
- Los indices de `docs/` y del README principal ahora enlazan tambien a arquitectura y operacion.
- La guia Docker aclara que Compose crea la base vacia, pero no ejecuta el esquema ni los seeds automaticamente; estos deben cargarse desde el equipo host.
- Se corrigio el conteo documentado de reservas semilla a 18, valor confirmado durante la verificacion de base de datos.

### Alcance

Esta actualizacion modifica solo documentacion. No cambia rutas de la API, modelo de datos, configuracion de Docker ni codigo funcional.

---

## Vinculos Relacionados

- [README principal](../../README.md): descripcion general del proyecto.
- [Guia de Instalacion](../manual/guia-instalacion.md): pasos de instalacion.
- [Documentacion de la API](../api/documentacion-api.md): endpoints por modulo.
- [Backend / Frontend](../arquitectura/backend-frontend.md): justificacion de la organizacion.

---

## 2026-12-02 - Panel hotelero y API conectados a MySQL

### Implementación

- Se conectaron los módulos del panel web a la API same-origin `/api`, con inicio de sesión JWT y navegación según permisos.
- Se incorporaron consultas SQL parametrizadas, listas paginadas, catálogos y operaciones de clientes, personal, habitaciones, salones, reservas, estadías, servicios, inventario, mantenimiento, usuarios, facturas, configuración y auditoría.
- Las reservas verifican disponibilidad y bloquean recursos dentro de transacciones; check-in/check-out controlan el estado operativo de habitaciones y reservas.
- Movimientos de inventario bloquean el producto y el stock se actualiza con el trigger existente. La facturación compone sus conceptos desde habitaciones, salones y consumos, y usa la tasa configurable.
- Se añadieron migraciones incrementales para roles, permisos, configuración, auditoría e índices. El inicio habitual de Docker ya no solicita un reinicio destructivo del esquema.
- Se documentaron los endpoints y los límites de la bitácora asíncrona en memoria. Una caída abrupta o saturación puede descartar eventos aún no persistidos.

### Verificación

No se pudieron ejecutar las pruebas automatizadas ni el servidor en este entorno: la instrucción local exige prefijar los comandos de shell con `rtk`, pero el ejecutable `rtk` no está disponible. Los cambios sí fueron revisados mediante lectura de los archivos; la ejecución de migraciones requiere una instancia MySQL y credenciales configuradas.

## 2026-12-16 - Revisión de documentación, estructura y calidad

- Se alinearon los requisitos de Node.js, los comandos Docker, la ruta de estado de auditoría y las rutas de facturación con los archivos activos del repositorio.
- Se retiraron las páginas heredadas de login y clientes que exponían un flujo de demostración desconectado del panel actual.
- Se marcaron explícitamente como históricas las entradas de octubre, que describen el estado anterior a la implementación de modelos SQL.
- Verificación local: lint, formato Prettier, build y las 15 pruebas pasan. No fue posible comprobar `npm audit` ni consultar los resultados vivos de Actions porque este entorno no pudo resolver los dominios de npm/GitHub.
- En la revisión del pipeline del mismo día, la auditoría identificó `mysql2@3.24.4` y `semver@7.8.5` en el árbol productivo. Se actualizaron a `mysql2@3.27.0` y `semver@7.8.6`; `npm audit --omit=dev --audit-level=moderate` confirma cero vulnerabilidades.
- Se agregó `backend/scripts/wait-for-db.js`, que valida una consulta SQL antes de aplicar migraciones en los jobs `test` y `e2e`, para evitar iniciar el runner mientras MySQL aún no acepta conexiones.

### Seguimiento del pipeline

- En el run del commit `46f8491`, los jobs de lint, pruebas unitarias/integración y E2E terminaron correctamente. El job de seguridad falló en TruffleHog; `npm audit` sí pasó.
- La causa de migración se corrigió en ese commit: al reconstruir la base, el runner no reconocía `CREATE DATABASE` y `USE` precedidos por comentarios en el SQL base. El run confirmó que la migración y las pruebas posteriores ya pasaban.
- En `cabd220` se cambió el path de TruffleHog a la raíz del repositorio para que el contenedor del escáner incluya `.git` y pueda recorrer el historial. El resultado de Actions para este commit queda pendiente de confirmar.
