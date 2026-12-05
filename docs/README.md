# Documentacion de RoyalStaySystem

Indice general de la documentacion tecnica y funcional del sistema de gestion hotelera RoyalStaySystem.

---

## Estructura de la Documentacion

```
docs/
├── README.md                     # Este indice
├── consultas-sql.md              # Catalogo de consultas SQL del sistema
├── arquitectura/
│   └── backend-frontend.md       # Justificacion de la separacion backend/frontend
├── c4/
│   ├── contexto.md               # Personas, alcance y contexto del sistema
│   └── contenedores.md           # Panel, API, base de datos y sus relaciones
├── operacion/
│   └── bitacora.md               # Registro de cambios, ejecuciones, pruebas y hallazgos
├── api/
│   └── documentacion-api.md      # Endpoints, autenticacion y ejemplos de la API
├── er/
│   ├── diccionario-datos.md      # Esquema base y tablas de migraciones de plataforma
│   └── datos-iniciales.md        # Catalogos y datos de prueba del sistema
├── manual/
│   ├── guia-instalacion.md       # Instalacion del entorno y la base de datos
│   └── manual-usuario.md         # Flujos de uso por rol
├── planificacion/
│   ├── alcance.md                # Alcance, objetivos y usuarios del sistema
│   └── convenciones.md           # Estandares tecnicos y de codigo
```

---

## Indice de Documentos

### Base de Datos

| Documento                                       | Descripcion                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [Diccionario de Datos](er/diccionario-datos.md) | Esquema hotelero base de 21 tablas y tablas adicionales de roles, configuración y auditoría |
| [Datos Iniciales](er/datos-iniciales.md)        | Catalogos de referencia y datos de prueba cargados en la base de datos                      |
| [Consultas SQL](consultas-sql.md)               | Catalogo de las 20 consultas del sistema organizadas por categoria                          |
| [Scripts SQL](../database/)                     | Esquema base, migraciones incrementales (`migrations/`), datos semilla y consultas          |

### Manuales

| Documento                                         | Descripcion                                                                |
| ------------------------------------------------- | -------------------------------------------------------------------------- |
| [Guia de Instalacion](manual/guia-instalacion.md) | Requisitos previos, instalacion del entorno y creacion de la base de datos |
| [Manual de Usuario](manual/manual-usuario.md)     | Flujos de trabajo de cada rol en el sistema                                |

### Arquitectura

| Documento                                              | Descripcion                                                               |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| [Backend / Frontend](arquitectura/backend-frontend.md) | Justificacion de la organizacion en `backend/`, `frontend/` y `database/` |
| [C4 — Contexto del sistema](c4/contexto.md)            | Personas usuarias, alcance del PMS y relación con el personal del hotel   |
| [C4 — Contenedores](c4/contenedores.md)                | Cliente web, API Express, MySQL y conexiones entre contenedores           |

### Operacion

| Documento                                      | Descripcion                                                     |
| ---------------------------------------------- | --------------------------------------------------------------- |
| [Bitacora de Ejecucion](operacion/bitacora.md) | Registro de cambios, ejecuciones, pruebas y hallazgos por fecha |

### API

| Documento                                           | Descripcion                                                      |
| --------------------------------------------------- | ---------------------------------------------------------------- |
| [Documentacion de la API](api/documentacion-api.md) | Endpoints, esquema de autenticacion JWT y convenciones de la API |

### Planificacion

| Documento                                        | Descripcion                                               |
| ------------------------------------------------ | --------------------------------------------------------- |
| [Alcance del Proyecto](planificacion/alcance.md) | Contexto, alcance, objetivos y usuarios del sistema       |
| [Convenciones](planificacion/convenciones.md)    | Estandares tecnicos, nomenclatura, patron de codigo y API |

---

## Convenciones

- La documentacion se mantiene en formato Markdown (`.md`).
- Las rutas entre documentos son relativas para que los enlaces funcionen dentro del repositorio.
- Cada documento incluye una tabla de contenidos cuando su extensión lo justifica.

---

## Vinculos Relacionados

- [README principal](../README.md): descripcion general del proyecto.
- [Esquema SQL](../database/scripts/database.sql): creacion de la base de datos (21 tablas y triggers).
- [Datos semilla](../database/seeds/PoblarBD_database.sql): datos de prueba del sistema.
- [Consultas SQL](../database/consultas/ConsultasBD_database.sql): las 20 consultas del catalogo en un solo script.
