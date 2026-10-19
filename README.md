# RoyalStaySystem

> Sistema de gestion hotelera (PMS - Property Management System) cuyo objetivo es automatizar y organizar los procesos mas relevantes dentro de un hotel.

![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-yellow)
![Backend](https://img.shields.io/badge/Backend-Node.js-339933)
![Framework](https://img.shields.io/badge/Framework-Express-lightgrey)
![Base de datos](https://img.shields.io/badge/Base%20de%20datos-MySQL%208-blue)
![Autenticacion](https://img.shields.io/badge/Autenticacion-JWT-black)

---

## Tabla de Contenidos

1. [Descripcion](#descripcion)
2. [Objetivos](#objetivos)
3. [Modulos del Sistema](#modulos-del-sistema)
4. [Caracteristicas Principales](#caracteristicas-principales)
5. [Tecnologias](#tecnologias)
6. [Estructura del Proyecto](#estructura-del-proyecto)
7. [Base de Datos](#base-de-datos)
8. [Requisitos Previos](#requisitos-previos)
9. [Instalacion](#instalacion)
10. [Instalacion con Docker](#instalacion-con-docker)
11. [Uso](#uso)
12. [Documentacion](#documentacion)
13. [Roadmap](#roadmap)

---

## Descripcion

RoyalStaySystem es un sistema de gestion hotelera que integra la operacion completa de un establecimiento hotelero en una sola plataforma: clientes, habitaciones, reservas, facturacion, mantenimiento, inventario y reportes.

El proyecto se concibe como un sistema completo que parte de un modelo de datos solido y normalizado (21 tablas relacionales) sobre el cual se construye una API REST con Node.js y Express. Cada modulo del esquema de base de datos se corresponde con un area operativa real del hotel, lo que garantiza que la informacion fluya de forma consistente entre todas las areas.

El desarrollo se organiza en cuatro frentes:

- **API REST**: Backend con Node.js y Express que expone la logica de negocio de los 14 modulos.
- **Frontend**: Interfaz web estatica (HTML + CSS + JS) que consume la API; sin framework por ahora.
- **Base de datos**: Modelo relacional normalizado en MySQL que soporta todos los procesos.
- **Documentacion**: Manuales, diccionario de datos, modelo entidad-relacion y especificaciones tecnicas.

La justificacion de esta separacion esta en [docs/arquitectura/backend-frontend.md](docs/arquitectura/backend-frontend.md).

---

## Objetivos

- Automatizar los procesos de reservacion, check-in, check-out y facturacion del hotel.
- Gestionar de forma eficiente la disponibilidad de habitaciones y salones de eventos.
- Mantener un control preciso del inventario y sus movimientos.
- Centralizar el registro de clientes, empleados y accesos al sistema.
- Generar reportes operativos y financieros para la toma de decisiones.
- Administrar el mantenimiento preventivo y correctivo de las instalaciones.
- Integrar los servicios adicionales (alimentos, transporte, spa, entre otros) a la facturacion.
- Garantizar la integridad y consistencia de la informacion mediante un modelo de datos normalizado.
- Proteger el acceso a la informacion con autenticacion basada en tokens JWT.

---

## Modulos del Sistema

| Modulo | Descripcion |
|--------|-------------|
| clientes | Registro y gestion de clientes, tipos de documento y datos de contacto |
| reservas | Reservacion de habitaciones y salones con control de estados |
| habitaciones | Administracion de habitaciones, tipos, capacidad y disponibilidad |
| salones | Gestion de salones para eventos, capacidad y disponibilidad |
| facturacion | Generacion de facturas, impuestos y metodos de pago |
| servicios | Catalogo de servicios adicionales para huespedes |
| inventario | Control de productos, stock y movimientos de entrada y salida |
| mantenimiento | Solicitudes de mantenimiento, tipos, prioridades y seguimiento |
| personal | Administracion de empleados, cargos y salarios |
| seguridad | Autenticacion de usuarios y control de acceso |
| auditoria | Trazabilidad de acciones y cambios en el sistema |
| reportes | Estadisticas operativas y financieras |
| configuracion | Parametrizacion general del sistema |
| compartido | Utilidades y componentes reutilizables entre modulos |

---

## Caracteristicas Principales

- API REST documentada para la integracion con el frontend.
- Autenticacion y autorizacion mediante tokens JWT.
- Reservacion de habitaciones y salones con gestion de fechas, estados y costos estimados.
- Check-in y check-out vinculados a estadias y empleados responsables.
- Facturacion con calculo automatico de subtotales, impuestos y totales.
- Registro de consumos de servicios y productos asociados a cada reserva.
- Control de inventario con actualizacion automatica de stock mediante disparadores (triggers).
- Sistema de mantenimiento con tipos, prioridades y seguimiento de estado.
- Credenciales cifradas para los usuarios del sistema.
- Modelo de datos con restricciones de integridad referencial y columnas calculadas.

---

## Tecnologias

| Capa | Tecnologia |
|------|------------|
| Backend | Node.js |
| Framework | Express |
| Frontend | HTML + CSS + JavaScript (sin framework por ahora) |
| Base de datos | MySQL 8.0+ |
| Autenticacion | JWT (JSON Web Tokens) |
| Modelado de datos | Diagrama entidad-relacion y normalizacion |
| Control de versiones | Git y GitHub |

---

## Estructura del Proyecto

```
RoyalStaySystem/
├── backend/               # API REST (Node.js + Express + MySQL)
│   ├── src/
│   │   ├── clientes/      # Gestion de clientes
│   │   │   ├── routes/    # Definicion de rutas API
│   │   │   ├── controllers/ # Controladores
│   │   │   ├── models/    # Modelos de datos
│   │   │   └── services/  # Logica de negocio
│   │   ├── personal/      # Empleados, cargos y usuarios
│   │   ├── seguridad/     # Autenticacion y autorizacion
│   │   ├── habitaciones/  # Habitaciones del hotel
│   │   ├── salones/       # Salones para eventos y conferencias
│   │   ├── reservas/      # Reservas, check-in y check-out
│   │   ├── servicios/     # Servicios hoteleros y consumos
│   │   ├── inventario/    # Inventario de productos y movimientos
│   │   ├── mantenimiento/ # Mantenimiento de instalaciones
│   │   ├── facturacion/   # Facturacion y pagos
│   │   ├── reportes/      # Generacion de reportes
│   │   ├── auditoria/     # Registro de auditoria
│   │   ├── configuracion/ # Configuracion del sistema
│   │   └── compartido/    # Fabrica CRUD reutilizable entre modulos
│   ├── config/            # Configuracion de la base de datos
│   ├── middleware/        # Middleware de Express (auth, errores)
│   ├── routes/            # Rutas globales de la API
│   ├── scripts/           # Runners db-migrate y db-seed
│   ├── tests/             # unit, integration y e2e (81 pruebas)
│   ├── server.js          # Punto de entrada del servidor
│   ├── app.js             # Configuracion de la aplicacion Express
│   ├── package.json
│   ├── Dockerfile         # Imagen de produccion
│   ├── Dockerfile.dev     # Imagen de desarrollo (todas las deps + database/)
│   └── README.md
├── frontend/              # Interfaz web estatica (HTML + CSS + JS)
│   ├── public/            # Paginas (index, login, clientes)
│   ├── src/js/            # Cliente API y logica de pantallas
│   └── src/css/           # Estilos
├── database/              # Modelo compartido (fuera de ambas apps)
│   ├── scripts/           # Script SQL del esquema
│   ├── seeds/             # Datos semilla de prueba
│   └── consultas/         # Catalogo de consultas SQL
├── docs/                  # Documentacion tecnica y funcional
├── docker-compose.yml     # Stack desarrollo (app + db + migracion/seed auto)
├── docker-compose.ci.yml  # Stack CI (app + db + tests)
└── .github/workflows/     # Pipelines CI/CD
```

---

## Base de Datos

El modelo relacional `bd_hotel_system_pms` contiene **21 tablas** organizadas en cinco areas:

| Area | Tablas |
|------|--------|
| Referencia | `tipo_documento`, `tipo_habitacion`, `tipo_salon`, `tipo_servicio`, `tipo_mantenimiento`, `cargo_empleado`, `metodo_pago`, `tipo_movimiento`, `estado_reserva`, `estado_estadia` |
| Negocio | `cliente`, `empleado`, `usuario`, `habitacion`, `salon`, `servicio`, `producto` |
| Transaccional | `reserva`, `reserva_habitacion`, `reserva_salon`, `estadia`, `consumo` |
| Financiera | `factura`, `detalle_factura` |
| Operativa | `mantenimiento`, `movimiento_inventario` |

Incluye:
- Claves primarias y foraneas con integridad referencial
- `CHECK` constraints para validar estados y rangos
- Columna calculada `detalle_factura.subtotal` (`GENERATED ALWAYS AS ... STORED`)
- Trigger `tg_actualizar_stock` que actualiza `producto.stock` al insertar en `movimiento_inventario`

Ver [Diccionario de Datos](docs/er/diccionario-datos.md) y [Datos Iniciales](docs/er/datos-iniciales.md).

---

## Requisitos Previos

| Herramienta | Version minima | Verificar |
|-------------|----------------|-----------|
| Node.js | 18+ | `node -v` |
| npm | 9+ | `npm -v` |
| MySQL | 8.0 | `mysql --version` |
| Git | cualquiera | `git --version` |
| Docker | 20+ (opcional) | `docker --version` |

---

## Instalacion

### 1. Clonar el repositorio

```bash
git clone https://github.com/jmartinezsys/RoyalStaySystem.git
cd RoyalStaySystem
```

### 2. Instalar dependencias (backend)

```bash
cd backend
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con DB_PASSWORD, JWT_SECRET, etc.
```

### 4. Crear la base de datos

```bash
mysql -u <usuario> -p < database/scripts/database.sql
```

### 5. Cargar datos de prueba

```bash
mysql -u <usuario> -p < database/seeds/PoblarBD_database.sql
```

### 6. Iniciar el servidor (desde `backend/`)

```bash
npm run dev
```

El servidor queda disponible en `http://localhost:3000`. El frontend se abre con `frontend/public/index.html` (ver [frontend/README.md](frontend/README.md)).

Para una guia detallada consultar la [Guia de Instalacion](docs/manual/guia-instalacion.md).

---

## Instalacion con Docker

Levantar el stack completo (backend + MySQL 8.0) con migracion y seed automaticos:

```bash
docker-compose up --build
```

Servicios definidos:

| Servicio | Descripcion |
|----------|-------------|
| `app` | Backend Node.js (`backend/Dockerfile.dev`) con recarga automatica |
| `db` | MySQL 8.0, base `bd_hotel_system_pms` creada automaticamente |

- La API queda en `http://localhost:3000`
- **Al iniciar, `app` ejecuta `db:migrate -- --fresh` y `db:seed`**, poblando la BD
- El frontend estatico se sirve desde `frontend/public/` (levantar con `npx serve frontend/public` en otro puerto si se desea)
- Volumen `mysql_data` persiste datos entre reinicios

Para CI: `docker-compose -f docker-compose.ci.yml up --build --abort-on-container-exit`

---

## Uso

La API expone los recursos del sistema para ser consumidos por el frontend. Los roles que operan en un hotel tienen flujos asociados:

- **Recepcion**: registra clientes, gestiona reservas y realiza check-in y check-out.
- **Facturacion**: genera facturas sobre los consumos y reservas de cada cliente.
- **Mantenimiento**: reporta y da seguimiento a las solicitudes sobre habitaciones y salones.
- **Inventario**: registra productos y controla entradas y salidas del stock.
- **Gerencia**: consulta reportes y estadisticas del negocio.

La documentacion de los endpoints se encuentra en [Documentacion de la API](docs/api/documentacion-api.md). El detalle de los flujos de usuario se encuentra en el [Manual de Usuario](docs/manual/manual-usuario.md).

---

## Documentacion

La documentacion completa del proyecto se encuentra en `docs/`, con un indice general en [docs/README.md](docs/README.md).

| Carpeta | Contenido |
|---------|-----------|
| `docs/api` | Documentacion tecnica de la API y endpoints |
| `docs/er` | Modelo entidad-relacion y diccionario de datos |
| `docs/manual` | Guia de instalacion y manual de usuario |
| `docs/arquitectura` | Decision y cambios de la separacion backend/frontend |
| `docs/operacion` | Bitacora de cambios, pruebas y resultados de ejecucion |
| `docs/planificacion` | Alcance del proyecto y convenciones tecnicas |

---

## Roadmap

- [x] Definir el stack tecnologico (Node.js, Express, MySQL, JWT).
- [ ] Implementar la capa de acceso a datos (modelos SQL reales).
- [ ] Desarrollar los modulos funcionales priorizados.
- [ ] Construir el modulo de autenticacion y control de acceso (`/api/auth/login`, JWT real).
- [ ] Implementar el modulo de reportes y estadisticas.
- [ ] Cubrir los modulos con pruebas unitarias, de integracion y de extremo a extremo.
- [x] Publicar la documentacion inicial de la API.
- [x] Stack Docker funcional con migracion/seed automaticos.
- [x] Frontend con login JWT y API base configurable.