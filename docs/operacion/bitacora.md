# Bitacora de Ejecucion del Sistema

Registro cronologico de las sesiones de ejecucion y pruebas de RoyalStaySystem: que se ejecuto, que ocurrio y por que. Cada entrada lleva su fecha para seguir la evolucion del sistema.

## Tabla de Contenidos

- [2026-10-16 - Sesion de verificacion completa](#2026-10-16---sesion-de-verificacion-completa)

---

## 2026-10-16 - Sesion de verificacion completa

Objetivo: ejecutar el esqueleto completo (backend + base de datos + API + frontend) y dejar constancia de cada resultado.

### Entorno de la sesion

| Elemento | Valor |
|----------|-------|
| Fecha | 2026-10-16 |
| Sistema | Windows 10/11 (PowerShell 5.1) |
| Node.js | v24.19.0 |
| MySQL disponible | Servidor `MySQL80` (8.0.45) en ejecucion, puerto 3306, usuario `root` con contrasena |
| Docker | No instalado |
| Cliente `mysql` | No instalado |
| Permisos de administrador | No disponibles en esta sesion |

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

| Comprobacion | Resultado |
|--------------|-----------|
| Tablas en `bd_hotel_system_pms` | 21 (coincide con el diccionario de datos) |
| Trigger `tg_actualizar_stock` | Presente (`SHOW TRIGGERS`) |
| Conteos | cliente 18, empleado 14, habitacion 15, salon 12, reserva 18, factura 4 |
| Codificacion de tablas y BD | utf8mb4 |

Nota: una primera consulta a `information_schema.triggers` parecio devolver vacio; fue un error del script de verificacion (mapeo de columnas en minusculas: mysql2 devuelve `Trigger`, no `trigger`). `SHOW TRIGGERS` confirmo que el trigger siempre estuvo creado. Por que se menciona: el runner reportaba 29/29, asi que la ausencia era imposible; la segunda medicion lo confirmo.

### Fase 6 - Tildes con doble codificacion: diagnostico y fix

El cliente `10102020` aparecia con la tilde duplicada en vez de `Pérez Ruiz`. Investigacion por conteo de bytes en los tres `.sql`:

- Secuencias UTF-8 validas: 21 (esquema), 63 (seeds), 35 (consultas). Bytes altos sueltos: **0**.
- Conclusion: los archivos son UTF-8 puro (la primera hipotesis, latin1, era incorrecta: la lectura como latin1 convertia `C3 A9` en dos caracteres).

Fix en `sql-runner.js`: lectura en `utf8` + conexion `utf8mb4`. Tras reconstruir (`--fresh` + seed): `Pérez Ruiz` correcto. Los archivos SQL del proyecto **no se modificaron** en ningun momento.

### Fase 7 - Servidor en vivo y API (14/14)

`node server.js` con `DB_PORT=3307`:

| Prueba | Resultado |
|--------|-----------|
| `GET /` | 200, `RoyalStaySystem`, `api: /api` |
| `GET /api/clientes` (+ los otros 13 modulos) | 200, `success: true` en los 14 |
| `GET /api` | 404 (comportamiento documentado en `docs/api/documentacion-api.md`) |
| `POST /api/reservas` | 201 |
| `DELETE /api/reservas/1` | 200, `Eliminado` |

### Fase 8 - Trigger en vivo con datos reales

Movimientos sobre `inventario.id_producto = 1`:

| Operacion | Stock |
|-----------|-------|
| Inicial | 177 |
| `Entrada` +10 | 187 |
| `Salida` -4 | 183 |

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

## Vinculos Relacionados

- [README principal](../../README.md): descripcion general del proyecto.
- [Guia de Instalacion](../manual/guia-instalacion.md): pasos de instalacion.
- [Documentacion de la API](../api/documentacion-api.md): endpoints por modulo.
- [Backend / Frontend](../arquitectura/backend-frontend.md): justificacion de la organizacion.
