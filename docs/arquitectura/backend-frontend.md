# Separacion Backend / Frontend

Justificacion de la organizacion del repositorio en dos aplicaciones independientes (`backend/` y `frontend/`) que se comunican por HTTP.

## Tabla de Contenidos

- [Decision](#decision)
- [Cambios Aplicados](#cambios-aplicados)
- [Motivos](#motivos)
- [Que va en cada parte](#que-va-en-cada-parte)
- [Por que la base de datos queda fuera](#por-que-la-base-de-datos-queda-fuera)
- [Por que el frontend no usa framework todavia](#por-que-el-frontend-no-usa-framework-todavia)
- [Contrato entre las partes](#contrato-entre-las-partes)

---

## Decision

El repositorio se organiza en tres bloques de primer nivel:

```
RoyalStaySystem/
├── backend/     # API REST (Node.js + Express + MySQL)
├── frontend/    # Interfaz web estatica (HTML + CSS + JS)
├── database/    # Modelo de datos compartido (fuera de ambas apps)
```

Cada bloque tiene su propio README con instrucciones de ejecucion.

---

## Cambios Aplicados

La separacion se llevo a codigo y configuracion, no solo a una convencion de carpetas:

| Area | Cambio aplicado | Resultado |
|------|-----------------|-----------|
| Backend | Se concentro la API Express en `backend/` con su propio `package.json`, configuracion, scripts y pruebas. | La instalacion y los comandos de la API se ejecutan desde `backend/`. |
| Base de datos | Los scripts SQL permanecen en `database/`; `backend/scripts/` incorpora runners para esquema y datos semilla. | La base sigue siendo una fuente compartida, sin duplicar SQL dentro de la API. |
| Frontend | Se agrego una interfaz estatica en `frontend/` con cliente HTTP y pantallas iniciales. | La capa visual puede evolucionar sin afectar dependencias o despliegue del backend. |
| Automatizacion | Docker Compose, Dockerfile y GitHub Actions se adaptaron a las rutas de `backend/`. | Los entornos local, de contenedores y CI usan la misma estructura. |
| Calidad | Las pruebas se separaron en unitarias, integracion y e2e bajo `backend/tests/`. | El contrato HTTP puede validarse sin mezclarlo con los archivos del frontend. |

Los modelos de datos por dominio continuan en implementacion. La estructura y el contrato HTTP ya estan listos, pero la persistencia SQL se incorpora modulo por modulo.

El detalle de ejecuciones, resultados y hallazgos se registra en la [Bitacora de Ejecucion](../operacion/bitacora.md).

---

## Motivos

1. **Despliegue independiente**: el backend se despliega como servicio (o contenedor) y el frontend como archivos estaticos. Ninguno depende del ciclo de vida del otro.
2. **Equipos y ritmos distintos**: la API avanza por modulos del negocio (clientes, reservas, facturacion...) mientras la interfaz avanza por pantallas; mezclarlos en una sola carpeta acopla decisiones que no tienen relacion.
3. **Pipeline separado**: el CI valida lint, tests y build del backend sin verse afectado por cambios visuales, y viceversa cuando el frontend adopte su propio toolchain.
4. **Reutilizacion**: la misma API podra servir a un futuro frontend movil o a integraciones de terceros sin modificar el backend.
5. **Claridad del repositorio**: quien abre el proyecto identifica en segundos donde vive la logica (`backend/`), donde vive la presentacion (`frontend/`) y cual es la fuente de verdad de los datos (`database/`).

---

## Que va en cada parte

| Bloque | Contenido | Como se ejecuta |
|--------|-----------|-----------------|
| `backend/` | `src/` (14 modulos con routes/controllers/models/services), `config/`, `middleware/`, `routes/`, `scripts/`, `tests/`, `server.js`, `app.js`, `package.json` | `npm install` y `npm run dev` dentro de `backend/` |
| `frontend/` | `public/` (paginas) y `src/js|css` (cliente API + estilos) | Abrir `frontend/public/index.html` o `npx serve public` |
| `database/` | `scripts/database.sql` (esquema), `seeds/` (datos), `consultas/` (catalogo SQL) | Scripts SQL ejecutados contra MySQL |

---

## Por que la base de datos queda fuera

El modelo de datos (`bd_hotel_system_pms`, 21 tablas) es anterior a ambas aplicaciones y es consumido por las dos: el backend lo lee/escribe mediante `config/database.js` y la documentacion (`docs/er/`) lo describe para el diseno del frontend. Ubicarlo dentro de `backend/` lo presentaria como un detalle de implementacion de la API, cuando en realidad es el cimiento compartido del sistema. Por eso permanece en la raiz, al mismo nivel que ambas apps.

---

## Por que el frontend no usa framework todavia

No se ha tomado la decision de framework (React, Vue, Angular u otro). El esqueleto actual es HTML + CSS + JavaScript plano, a proposito:

- Es **ejecutable desde el dia uno**: no requiere instalacion, compilacion ni toolchain.
- **No bloquea** la decision futura: cuando se elija framework, este esqueleto sirve como referencia funcional de que endpoints consume cada pantalla.
- El cliente API (`frontend/src/js/api.js`) define el contrato de consumo y se puede portar tal cual al framework elegido.

---

## Contrato entre las partes

- Base URL del backend: `http://localhost:3000` (variable `PORT` en `backend/.env`).
- Recursos: `/api/{modulo}` con CRUD estandar (ver `docs/api/documentacion-api.md`).
- Formato de respuesta: `{ success: bool, data: any, message?: string }`.
- Salud del servicio: `GET /` responde los datos del sistema; la ruta base `GET /api` responde `404` (comportamiento documentado y probado).
- Autenticacion futura: cabecera `Authorization: Bearer <token>` (JWT firmado con `JWT_SECRET`).

---

## Vinculos Relacionados

- [README principal](../../README.md): descripcion general y estructura del proyecto.
- [Documentacion de la API](../api/documentacion-api.md): endpoints por modulo.
- [Diccionario de Datos](../er/diccionario-datos.md): las 21 tablas del modelo.
- [Convenciones](../planificacion/convenciones.md): estandares tecnicos y de codigo.
