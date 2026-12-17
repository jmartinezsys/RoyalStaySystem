# C4 — Contenedores

El nivel de contenedores muestra las unidades ejecutables y los almacenes de datos de RoyalStaySystem. En el despliegue local con Docker Compose hay dos servicios: `app` y `db`. El panel se ejecuta en el navegador, pero sus archivos estáticos los sirve el backend desde el mismo origen.

```mermaid
flowchart LR
    employee[Personal del hotel]
    browser[Navegador del empleado]

    subgraph system[RoyalStaySystem]
        app[Servicio app<br/>Node.js 24 y Express<br/>sirve el panel /app y la API /api]
        db[(Base de datos MySQL 8<br/>BD hotelera y configuración)]
        audit[Cola de auditoría<br/>en memoria del proceso API]
    end

    employee -->|Usa| browser
    browser -->|Carga estáticos en /app<br/>y envía JSON a /api con JWT| app
    app -->|mysql2 · SQL parametrizado<br/>transacciones y pool| db
    app -->|Encola eventos sin bloquear la respuesta| audit
    audit -->|Inserta por lotes| db
```

## Contenedores y responsabilidades

| Contenedor        | Ejecución                                                                                       | Responsabilidad                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cliente web       | JavaScript en el navegador; archivos estáticos del directorio `frontend/`, servidos en `/app`.  | Muestra el panel y llama a la API desde el mismo origen. No accede a MySQL.                                                                               |
| Servicio `app`    | Proceso Node.js 24 con Express. Sirve el cliente web en `/app` y atiende la API REST en `/api`. | Autentica empleados, aplica permisos y reglas hoteleras, valida solicitudes y ejecuta operaciones SQL. El panel y la API comparten este proceso y puerto. |
| Servicio `db`     | MySQL 8 en Docker Compose.                                                                      | Conserva los datos del hotel, roles, permisos, configuración y eventos de auditoría que ya fueron insertados.                                             |
| Cola de auditoría | Memoria del proceso API, acotada y drenada por lotes.                                           | Reduce el trabajo de escritura en la ruta de solicitud. Es un componente interno, no un contenedor independiente ni una cola durable.                     |

## Relaciones y datos

- El navegador solicita el panel y la API en el mismo origen local (`http://localhost:3000`); por eso CORS no se requiere para el uso habitual.
- Las llamadas del panel a rutas protegidas envían `Authorization: Bearer <token>`.
- La API utiliza un pool `mysql2`, consultas parametrizadas y transacciones para cambios que deben ser consistentes, como reservas, consumos y movimientos de inventario.
- El esquema de negocio parte de 21 tablas de `database/scripts/database.sql`. La migración agrega seis tablas de plataforma: `rol`, `permiso`, `rol_permiso`, `cargo_rol`, `configuracion_sistema` y `auditoria_evento`. El runner crea además `schema_migrations` para registrar migraciones y el seed crea `seed_runs` para evitar cargas duplicadas; son tablas técnicas, no entidades adicionales del dominio hotelero.
- La cola de auditoría vive en memoria. Si el proceso se interrumpe o la cola alcanza su límite, algunos eventos pendientes pueden perderse; consulta [arquitectura backend/frontend](../arquitectura/backend-frontend.md#persistencia-y-rendimiento).

## Ejecución local

Desde la raíz del repositorio:

```powershell
docker compose up --build
```

Compose inicia `app` y `db`. El backend aplica migraciones incrementales y seed según la configuración del proyecto. Abre el [panel web local](http://localhost:3000/app); el endpoint de salud es [http://localhost:3000/api/health](http://localhost:3000/api/health).
