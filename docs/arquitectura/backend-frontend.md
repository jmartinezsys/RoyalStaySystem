# Arquitectura del sistema

RoyalStaySystem utiliza una API Express conectada a MySQL y un panel web estático en JavaScript. El navegador consume la API; no se conecta directamente a MySQL.

## Componentes

| Componente                      | Responsabilidad                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| `frontend/`                     | Inicio de sesión, panel por permisos, formularios y llamadas HTTP a la API.                |
| `backend/`                      | Autenticación JWT, autorización, reglas hoteleras, operaciones transaccionales y API REST. |
| `database/scripts/database.sql` | Esquema base de 21 tablas y triggers del proyecto.                                         |
| `database/migrations/`          | Tablas y cambios incrementales para roles, permisos, auditoría, configuración e índices.   |

El panel se sirve desde el mismo backend en `/app/`; así comparte el origen y usa `/api` sin configuración adicional. `API_BASE` puede configurarse en el elemento `meta[name="api-base"]` o con `window.__API_BASE__` para desplegar el frontend por separado.

## Persistencia y rendimiento

El backend usa un pool MySQL con límites configurables (`DB_POOL_SIZE`, `DB_QUEUE_LIMIT`). Las búsquedas ofrecen paginación, filtros y ordenamiento limitado a campos permitidos. Las reservas bloquean los recursos involucrados y validan conflictos dentro de una transacción. El inventario bloquea la fila del producto al registrar movimientos y no permite stock negativo. La facturación se genera desde los conceptos persistidos y la tasa se obtiene de `configuracion_sistema`.

La bitácora se inserta de forma asíncrona y por lotes para mantener baja la latencia de las solicitudes. La cola es acotada y residente en memoria; ante caída abrupta o saturación puede perder eventos. `GET /api/audit-status` expone el número pendiente y los eventos descartados a usuarios con permiso de auditoría. No se debe usar este mecanismo como registro regulatorio durable.

## Seguridad

- `/api/health` es público; las operaciones requieren un JWT Bearer.
- Los permisos se resuelven por cargo y roles en la base de datos y se incluyen en el token.
- Contraseñas con bcrypt; el primer usuario administrador se crea manualmente según la guía de instalación.
- CORS se limita a los orígenes indicados por `CORS_ORIGINS`; el panel servido por `/app/` es same-origin.
- Secretos y conexión de base de datos se configuran mediante variables de entorno.

## Ejecución

Desde la raíz, `docker compose up --build` crea el servicio de API y MySQL. Para una instalación local, consulta la [guía de instalación](../manual/guia-instalacion.md). Las migraciones son incrementales y el reinicio normal no recrea ni borra la base.

## Referencias

- [Documentación de la API](../api/documentacion-api.md)
- [Diccionario de datos](../er/diccionario-datos.md)
- [Bitácora de ejecución](../operacion/bitacora.md)
