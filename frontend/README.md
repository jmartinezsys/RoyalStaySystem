# Frontend RoyalStaySystem

Panel de operación hotelera en HTML, CSS y JavaScript nativo. No requiere build ni guarda datos de negocio localmente.

## Ejecución

Con la API y la base de datos en marcha, abre `http://localhost:3000/app`. El mismo origen sirve el panel y `/api`; esto evita configuración CORS para el uso habitual.

Para servirlo en otro origen, configura `CORS_ORIGINS` en `backend/.env` con el origen exacto del frontend y coloca la URL completa de la API en `<meta name="api-base" content="https://api.example.com/api">` de `public/index.html`. No se habilitan orígenes cruzados por defecto.

## Uso

Inicia sesión con un usuario de la tabla `usuario`; los permisos se cargan a partir del rol/cargo. El token se guarda en `sessionStorage`, se envía como Bearer y se elimina al cerrar sesión o recibir 401. No existe un modo demo.

El panel cubre clientes, personal, habitaciones, salones, reservas, servicios, inventario, mantenimiento, facturación, usuarios, reportes y configuración según los permisos del usuario. Reservas exponen check-in, check-out y cancelación; las facturas se emiten al cerrar la estadía.

## Estructura

```text
public/index.html     Shell y formulario de acceso
src/js/api.js         Cliente HTTP autenticado
src/js/app.js         Vistas, formularios, permisos y flujos del panel
src/css/styles.css    Diseño adaptable
```

Contrato, rutas y respuestas: [documentación de API](../docs/api/documentacion-api.md).
