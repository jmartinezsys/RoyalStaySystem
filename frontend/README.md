# Frontend - RoyalStaySystem

Interfaz web del sistema de gestion hotelera. Esqueleto estatico en **HTML + CSS + JavaScript** sin framework, que consume la API del backend.

## Estructura

```
frontend/
├── public/
│   ├── index.html        # Panel principal con los 14 modulos (requiere login)
│   ├── login.html        # Pagina de autenticacion (obtiene JWT)
│   └── clientes.html     # Demo del modulo clientes (listar + crear, requiere login)
├── src/
│   ├── js/
│   │   ├── api.js        # Cliente HTTP (fetch) con auth JWT y API base configurable
│   │   ├── app.js        # Logica del panel principal
│   │   └── clientes.js   # Logica de la demo de clientes
│   └── css/
│       └── styles.css    # Estilos del panel
└── README.md
```

## Ejecucion

No requiere instalacion ni compilacion. Con el backend en marcha (`npm run dev` en `backend/`):

Opcion 1 — abrir directamente en el navegador (requiere servidor para CORS):

```bash
cd frontend
npx serve public
```

Opcion 2 — servir con cualquier servidor estatico (Python, VS Code Live Server, etc.):

```bash
cd frontend/public
python -m http.server 8080
```

## Autenticacion

- Al abrir `index.html` o `clientes.html`, si no hay token JWT valido, redirige a `login.html`.
- `login.html` envia `POST /api/auth/login` con `username` y `password`.
- El token se guarda en `localStorage` y se adjunta automaticamente en `Authorization: Bearer <token>`.
- El boton "Cerrar sesion" en el panel limpia el token y vuelve al login.

## Configuracion de la API

La URL base se puede configurar de tres formas (prioridad descendente):

1. `window.__API_BASE__` inyectada en el HTML (ej. `<script>window.__API_BASE__='http://localhost:3000/api'</script>`)
2. `localStorage.setItem('api_base_url', 'http://otro-host:3000/api')`
3. Por defecto: `http://localhost:3000/api`

## Decision tecnologica

El frontend se mantiene sin framework de forma intencional (ver `docs/arquitectura/backend-frontend.md`): el esqueleto es ejecutable desde el dia uno y la eleccion de React, Vue, Angular u otro queda abierta para cuando el proyecto lo requiera.