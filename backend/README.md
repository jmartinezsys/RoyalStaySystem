# Backend - RoyalStaySystem

API REST del sistema de gestion hotelera construida con **Node.js + Express + MySQL**.

## Estructura

```
backend/
├── src/                    # 14 modulos del negocio
│   └── {modulo}/
│       ├── routes/         # Definicion de endpoints (usa la fabrica crud)
│       ├── controllers/    # Manejo HTTP (usa la fabrica crud)
│       ├── models/         # Acceso a datos (pendiente de implementar por modulo)
│       ├── services/       # Logica de negocio (usa la fabrica crud)
│       └── compartido/crud # Fabrica createRouter/createController/createService
├── config/                 # Pool MySQL: connectDB(), query(), transaction()
├── middleware/             # auth (JWT) y manejo de errores
├── routes/                 # Montaje global de /api/{modulo}
├── scripts/                # db-migrate y db-seed (ejecutan los SQL de database/)
├── tests/                  # unit, integration y e2e (81 pruebas)
├── server.js               # Punto de entrada (conecta BD y escucha)
├── app.js                  # Aplicacion Express (GET / de salud + /api)
└── package.json
```

Patron por modulo: `Routes -> Controller -> Service -> Model -> Database`.

## Ejecucion

```bash
cd backend
npm install
cp .env.example .env   # completar DB_PASSWORD y JWT_SECRET
npm run db:migrate     # crea el esquema (agregar -- --fresh para reconstruir)
npm run db:seed         # carga los datos de prueba
npm run dev             # desarrollo con recarga (http://localhost:3000)
```

## Scripts

| Script                            | Descripcion                                    |
| --------------------------------- | ---------------------------------------------- |
| `npm start`                       | Servidor en produccion                         |
| `npm run dev`                     | Desarrollo con recarga automatica              |
| `npm test`                        | Toda la suite (unit + integration + e2e)       |
| `npm run test:coverage`           | Tests con reporte de cobertura                 |
| `npm run lint`                    | ESLint                                         |
| `npm run build`                   | Valida que la app carga correctamente          |
| `npm run db:migrate [-- --fresh]` | Ejecuta `database/scripts/database.sql`        |
| `npm run db:seed`                 | Ejecuta `database/seeds/PoblarBD_database.sql` |
| `npm run ci`                      | Pipeline local: lint + cobertura + build       |

## Endpoints

Salud: `GET /`. Recursos: `/api/{modulo}` con GET, GET /:id, POST, PUT, DELETE.
Detalle en `docs/api/documentacion-api.md`.
