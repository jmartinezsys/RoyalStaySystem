# Frontend - RoyalStaySystem

Interfaz web del sistema de gestion hotelera. Esqueleto estatico en **HTML + CSS + JavaScript** sin framework, que consume la API del backend.

## Estructura

```
frontend/
├── public/
│   ├── index.html        # Panel principal con los 14 modulos
│   └── clientes.html     # Demo del modulo clientes (listar + crear)
├── src/
│   ├── js/
│   │   ├── api.js        # Cliente HTTP (fetch) hacia http://localhost:3000/api
│   │   ├── app.js        # Logica del panel principal
│   │   └── clientes.js   # Logica de la demo de clientes
│   └── css/
│       └── styles.css    # Estilos del panel
└── README.md
```

## Ejecucion

No requiere instalacion ni compilacion. Con el backend en marcha (`npm run dev` en `backend/`):

Opcion 1 — abrir directamente en el navegador:

```
frontend/public/index.html
```

Opcion 2 — servir con un servidor estatico:

```bash
cd frontend
npx serve public
```

## Decision tecnologica

El frontend se mantiene sin framework de forma intencional (ver `docs/arquitectura/backend-frontend.md`): el esqueleto es ejecutable desde el dia uno y la eleccion de React, Vue, Angular u otro queda abierta para cuando el proyecto lo requiera.
