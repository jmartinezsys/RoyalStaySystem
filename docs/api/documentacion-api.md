# API RoyalStaySystem

API REST Node.js + Express que persiste la operación en MySQL (`bd_hotel_system_pms`). Los endpoints de negocio requieren JWT y permisos; el modo demo local ya no forma parte del panel.

## Convenciones

- Base local: `http://localhost:3000/api`.
- JSON UTF-8. Respuesta de colección: `{ "success": true, "data": [], "meta": { "total": 0, "page": 1, "limit": 50 } }`.
- Las colecciones admiten `page`, `limit` (máximo 200), `q`, `sort` (campos permitidos) y `order=asc|desc` donde aplica.
- IDs y nombres de campos corresponden al esquema de `database/scripts/database.sql`.
- Errores SQL por datos inválidos se devuelven como 400; conflicto de negocio como 409; JWT ausente o inválido como 401; falta de permiso como 403.

## Autenticación

`POST /auth/login` recibe `{ "username": "...", "password": "..." }`. Devuelve un JWT de acceso y perfil con permisos. El panel guarda el token en `sessionStorage` y lo envía como `Authorization: Bearer <token>`. La duración se configura con `JWT_EXPIRES_IN` (15 minutos por defecto).

`GET /auth/me` devuelve el perfil del token. `JWT_SECRET` debe configurarse con al menos 32 caracteres aleatorios. Las contraseñas de `usuario.password` se verifican con bcrypt; los valores de ejemplo antiguos del seed son marcadores y no permiten iniciar sesión.

## Rutas

| Método              | Ruta                                                                                                                    | Función                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| GET                 | `/health`                                                                                                               | Estado de API, sin acceso a datos personales                                                        |
| GET                 | `/dashboard`                                                                                                            | Indicadores de operación para usuarios autenticados; ingresos solo si tienen permiso de facturación |
| GET                 | `/catalogos`                                                                                                            | Tipos de documento, cargos, categorías y tipos de mantenimiento                                     |
| GET/POST            | `/clientes`                                                                                                             | Listar y crear clientes                                                                             |
| GET/PUT/DELETE      | `/clientes/:id`                                                                                                         | Consultar, actualizar y eliminar clientes                                                           |
| GET/POST/PUT/DELETE | `/personal`, `/habitaciones`, `/salones`, `/servicios`, `/inventario`, `/mantenimiento`, `/seguridad`, `/configuracion` | CRUD según permisos y campos del esquema                                                            |
| GET/POST/PUT/DELETE | `/reservas`                                                                                                             | Consultar y crear reservas; las fechas, habitación y disponibilidad se validan en transacción       |
| GET                 | `/reservas/disponibilidad?entrada=...&salida=...`                                                                       | Habitaciones sin conflicto para el intervalo                                                        |
| GET                 | `/reservas/disponibilidad-salones?entrada=...&salida=...`                                                               | Salones sin conflicto para el intervalo                                                             |
| POST                | `/reservas/:id/checkin`                                                                                                 | Abrir estadía y cambiar estados de reserva/habitación en transacción                                |
| POST                | `/reservas/:id/checkout`                                                                                                | Finalizar estadía y liberar habitaciones en transacción                                             |
| POST                | `/reservas/:id/cancel`                                                                                                  | Cancelar reserva pendiente o confirmada                                                             |
| POST                | `/reservas/:id/consumos`                                                                                                | Registrar servicio o producto durante una estadía; el producto genera movimiento de salida          |
| POST                | `/inventario/movimientos`                                                                                               | Registrar entrada/salida; MySQL actualiza stock mediante trigger                                    |
| GET                 | `/inventario/movimientos`                                                                                               | Historial paginado de movimientos                                                                   |
| GET/POST            | `/facturacion`                                                                                                          | Consultar facturas y emitir una factura para reserva finalizada                                     |
| GET                 | `/facturacion/:id`                                                                                                      | Consultar una factura                                                                               |
| GET                 | `/reportes`, `/reportes/:id`                                                                                            | Reportes agregados de solo lectura                                                                  |
| GET                 | `/auditoria`, `/auditoria/:id`                                                                                          | Eventos de auditoría paginados                                                                      |
| GET/PUT             | `/configuracion`, `/configuracion/:clave`                                                                               | Consultar y actualizar configuración, incluida `impuesto_porcentaje`                                |
| GET                 | `/seguridad/roles`, `/seguridad/roles/:id/permisos`                                                                     | Consultar roles y permisos asociados                                                                |
| PUT                 | `/seguridad/roles/:id/permisos`, `/seguridad/cargos/:id/roles`                                                          | Administrar permisos de roles y asignaciones de roles a cargos                                      |

Las rutas CRUD no sustituyen los flujos de negocio: las reservas se cancelan con `/cancel`, se finalizan con check-out y las facturas emitidas son inmutables. La respuesta de las colecciones incluye `meta` con paginación; algunos recursos de seguridad tienen rutas específicas adicionales a su CRUD.

## Permisos iniciales

Las migraciones crean roles y permisos explícitos y relacionan cargos existentes: Gerente → administración; Recepcionista → clientes, reservas, estadías y lectura de habitaciones/servicios; Contador → facturación e informes financieros; Mantenimiento → incidencias y consultas operativas. Los demás cargos quedan sin permisos de módulos hasta que administración les asigne un rol. La autorización se incluye en el JWT y se actualiza al iniciar sesión nuevamente.

## Transacciones y consistencia

- Las reservas bloquean habitaciones y salones solicitados, verifican solapamientos y guardan cabecera/detalles antes de confirmar.
- Check-in/check-out actualizan estadías, reservas y habitaciones de forma atómica.
- Consumos de productos y movimientos de stock usan transacciones; no se permite stock negativo.
- Facturación requiere reserva finalizada y sin factura existente. Los conceptos se toman de habitaciones, salones y consumos; subtotal e impuesto se calculan en servidor. El total es generado por MySQL.

## Auditoría

Se registran lecturas y escrituras de negocio, intentos de autenticación, ruta, código HTTP, usuario, campos/cambios y `X-Request-Id`. La escritura se encola en memoria y persiste asíncronamente en `auditoria_evento`. `GET /api/audit-status` (solo auditoría) expone pendientes y eventos descartados. Un cierre abrupto o una cola llena puede perder eventos que aún no alcanzaron MySQL; no se considera una bitácora durable estricta.

## Primer administrador

Ver la [guía de instalación](../manual/guia-instalacion.md#crear-el-primer-administrador). Nunca se debe usar una contraseña en texto plano en SQL.
