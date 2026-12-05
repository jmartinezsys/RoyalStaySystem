# C4 — Contexto del sistema

Este diagrama presenta RoyalStaySystem como un sistema de gestión hotelera (PMS) y a las personas que lo usan. El huésped es atendido por el hotel, pero no tiene una cuenta ni accede directamente a la aplicación en la versión actual.

```mermaid
flowchart LR
    manager[Gerencia y administración]
    reception[Personal de recepción]
    accounting[Personal de contabilidad]
    maintenance[Personal de mantenimiento]

    subgraph boundary[Software del hotel]
        pms([RoyalStaySystem<br/>PMS para operación hotelera])
    end

    manager -->|Administra usuarios, permisos y configuración| pms
    reception -->|Gestiona huéspedes, disponibilidad, reservas y estadías| pms
    accounting -->|Consulta y emite facturas e informes| pms
    maintenance -->|Registra mantenimientos y consulta recursos e inventario| pms
```

## Personas y responsabilidades

| Persona                   | Uso principal                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Gerencia y administración | Configura el hotel, administra permisos y consulta las operaciones.                           |
| Recepción                 | Mantiene datos de huéspedes, revisa disponibilidad y gestiona reservas y estadías.            |
| Contabilidad              | Revisa facturación e informes financieros según los permisos asignados.                       |
| Mantenimiento             | Registra trabajos sobre habitaciones o salones y consulta habitaciones, salones e inventario. |

El acceso se controla mediante cuentas de empleados. Los permisos se asignan al cargo por medio de roles. El huésped se representa como un registro de cliente y sus operaciones las realiza personal autorizado.

## Alcance del sistema

RoyalStaySystem cubre clientes, empleados, usuarios, habitaciones, salones, reservas, estadías, servicios, consumos, inventario, movimientos, mantenimiento, facturación, configuración y auditoría. En esta versión no hay integraciones externas ni un portal de autoservicio para huéspedes. El detalle de las piezas de software está en el [diagrama de contenedores](contenedores.md).
