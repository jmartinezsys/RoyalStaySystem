# Documentacion de la API

Especificacion de la API REST de RoyalStaySystem, construida sobre Node.js, Express y MySQL, con autenticacion por tokens JWT.

> Estado: los modulos estan definidos con rutas, controladores y servicios listos (patron CRUD compartido). Los modelos SQL se implementan de forma incremental.

## Tabla de Contenidos

- [Convenciones Generales](#convenciones-generales)
- [Autenticacion](#autenticacion)
- [Respuestas](#respuestas)
- [Endpoints por Modulo](#endpoints-por-modulo)
- [Ejemplos](#ejemplos)

---

## Convenciones Generales

- **Base URL**: `http://localhost:3000/api`
- **Formato de datos**: JSON.
- **Recursos en plural**: `/clientes`, `/reservas`, `/habitaciones`.
- **Identificadores**: numericos, expuestos en la URL (`/clientes/1`).
- **Versionado**: prefijo `/v1` reservado para futuras versiones.

### Metodos HTTP

| Metodo | Uso |
|--------|-----|
| GET | Consultar recursos o colecciones |
| POST | Crear recursos |
| PUT / PATCH | Actualizar recursos |
| DELETE | Eliminar recursos |

---

## Autenticacion

El acceso a los endpoints protegidos requiere un token JWT validado por el middleware `backend/middleware/auth.js`.

### Middleware aplicado

- `authenticateToken`: valida el token, carga el usuario y sus roles desde la tabla `usuario`.
- `authorizeRoles(...roles)`: restringe el acceso segun el rol del empleado asociado.

### Uso del token

Incluir el token en la cabecera de autorizacion:

```
Authorization: Bearer <token>
```

Respuestas del middleware:

| Respuesta | Codigo | Motivo |
|-----------|--------|--------|
| Token de acceso requerido | 401 | No se envio la cabecera de autorizacion |
| Usuario no valido | 403 | El usuario no existe en la base de datos |
| Token invalido o expirado | 403 | Firma JWT incorrecta o token vencido |
| Acceso denegado | 403 | El rol no esta incluido en `authorizeRoles` |

### Permisos por rol

La autorizacion depende del cargo del empleado asociado al usuario. Por ejemplo, la facturacion requiere el rol de contabilidad o gerencia; el check-in y check-out se gestionan desde recepcion.

---

## Respuestas

### Respuesta exitosa

```json
{
  "data": { }
}
```

### Error de validacion

Codigo HTTP `400`:

```json
{
  "error": "mensaje de validacion"
}
```

### No autorizado

Codigo HTTP `401`: falta el token o es invalido.

### Acceso denegado

Codigo HTTP `403`: el usuario no tiene permisos para la operacion.

### Recurso no encontrado

Codigo HTTP `404`.

### Error interno

Codigo HTTP `500`.

---

## Endpoints por Modulo

Todos los modulos se montan bajo `/api` y exponen el CRUD estandar definido por el router compartido (`backend/src/compartido/crud/`):

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/{modulo} | Listar recursos |
| GET | /api/{modulo}/:id | Consultar un recurso |
| POST | /api/{modulo} | Crear recurso |
| PUT | /api/{modulo}/:id | Actualizar recurso |
| DELETE | /api/{modulo}/:id | Eliminar recurso |

### Modulos registrados

El montaje global se define en `backend/routes/index.js`:

| Modulo | Ruta | Descripcion |
|--------|------|-------------|
| clientes | /api/clientes | Gestion de clientes |
| personal | /api/personal | Gestion de empleados |
| seguridad | /api/seguridad | Usuarios, roles y autenticacion |
| habitaciones | /api/habitaciones | Gestion de habitaciones |
| salones | /api/salones | Gestion de salones y eventos |
| reservas | /api/reservas | Reservas de alojamiento |
| servicios | /api/servicios | Servicios ofrecidos |
| inventario | /api/inventario | Productos en bodega |
| mantenimiento | /api/mantenimiento | Solicitudes de mantenimiento |
| facturacion | /api/facturacion | Facturas y cobros |
| reportes | /api/reportes | Consultas y reportes operativos |
| auditoria | /api/auditoria | Registro de auditoria |
| configuracion | /api/configuracion | Parametros del sistema |
| compartido | /api/compartido | Recursos compartidos |

> La ruta base `GET /api` responde `404`; solo responden los modulos registrados (verificado en `backend/tests/e2e/api.test.js`). La raiz `GET /` expone el estado del servicio.

---

## Ejemplos

### Crear un cliente

```
POST /api/clientes
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "id_tipo_documento": 1,
  "numero_documento": "10102020",
  "nombres_c": "Juan David",
  "apellidos_c": "Perez Ruiz",
  "sexo_c": "M",
  "telefono_c": "3109876534",
  "direccion_c": "Calle 45 #12-30",
  "nacionalidad": "Colombiana"
}
```

### Crear una reserva

```
POST /api/reservas
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "id_cliente": 1,
  "fecha_entrada": "2026-05-01T14:00:00",
  "fecha_salida": "2026-05-05T12:00:00",
  "habitaciones": [
    { "id_habitacion": 101, "precio_noche": 150000 }
  ]
}
```

### Autenticacion (pendiente de implementar)

> El endpoint `/api/auth/login` se implementara en el modulo `seguridad`. Mientras tanto, el middleware `authenticateToken` ya esta disponible y el token se genera firmando el `id_usuario` con `JWT_SECRET` (ver `.env.example`).

---

## Vinculos Relacionados

- [Guia de Instalacion](../manual/guia-instalacion.md)
- [Diccionario de Datos](../er/diccionario-datos.md)
- [README principal](../../README.md)