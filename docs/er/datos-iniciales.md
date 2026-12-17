# Datos Iniciales

Catalogos de referencia y datos de prueba que se cargan en la base de datos `bd_hotel_system_pms` mediante el script de datos semilla (`database/seeds/PoblarBD_database.sql`).

## Tabla de Contenidos

- [Catalogos de Referencia](#catalogos-de-referencia)
- [Entidades de Negocio](#entidades-de-negocio)
- [Catalogos de Habitaciones y Salones](#catalogos-de-habitaciones-y-salones)
- [Servicios ofrecidos](#servicios-ofrecidos)
- [Productos en Inventario](#productos-en-inventario)

---

## Catalogos de Referencia

### Tipos de Documento

| Codigo | Nombre                              |
| ------ | ----------------------------------- |
| CC     | Cedula de ciudadania                |
| TI     | Tarjeta de identidad                |
| CE     | Cedula de extranjeria               |
| PAS    | Pasaporte                           |
| NIT    | Numero de identificacion tributaria |
| PEP    | Permiso especial de permanencia     |
| RC     | Registro civil                      |
| VNM    | Visa de negocios                    |
| VTP    | Visa de turismo                     |
| OTH    | Otro documento                      |

### Cargos

| Cargo         |
| ------------- |
| Gerente       |
| Recepcionista |
| Camarera      |
| Mantenimiento |
| Contador      |
| Botones       |
| Conductor     |
| Seguridad     |

### Tipos de Mantenimiento y Prioridad

| Tipo                          | Prioridad |
| ----------------------------- | --------- |
| Limpieza y saneamiento        | Inmediata |
| Comodidad                     | Media     |
| Suministros                   | Media     |
| Conectividad                  | Baja      |
| Funcionamiento de instalacion | Alta      |
| Electricidad                  | Alta      |
| Plomeria                      | Alta      |
| Carpinteria                   | Baja      |
| Pintura                       | Media     |
| Jardineria                    | Baja      |

### Categorias de Servicio

Alimentos y bebidas, Spa y bienestar, Lavanderia, Transporte, Entretenimiento, Comunicacion, Gimnasio, Negocios/Eventos, Ninera/Kids Club, Otros.

### Categorias de Producto

Alimentos y bebidas, Amenidades, Limpieza, Papeleria, Mantenimiento, Electronicos, Textiles, Mobiliario, Decoracion, Otros.

---

## Entidades de Negocio

### Datos Semilla Cargados

| Recurso                      | Cantidad |
| ---------------------------- | -------- |
| Clientes                     | 18       |
| Empleados                    | 14       |
| Usuarios                     | 6        |
| Habitaciones                 | 15       |
| Salones                      | 12       |
| Servicios                    | 13       |
| Productos de inventario      | 13       |
| Reservas                     | 18       |
| Asignaciones de habitacion   | 16       |
| Asignaciones de salon        | 4        |
| Estadias                     | 11       |
| Consumos                     | 18       |
| Movimientos de inventario    | 10       |
| Solicitudes de mantenimiento | 6        |
| Facturas                     | 4        |

### Clientes Semilla

Cobertura internacional con nacionalidades colombiana, estadounidense, francesa, argentina, mexicana, britanica, espanola, canadiense y alemana. Se incluyen personas naturales y dos empresas (ONG y empresa constructora), cubriendo tipos de documento CC, TI, CE, PAS y NIT.

### Empleados Semilla

Distribuidos entre gerencia, recepcion, camareria, mantenimiento, contabilidad, botones, conductor y seguridad, con fechas de contratacion entre 2022 y 2024. Solo los cargos de gestion (gerentes, recepcionistas y contadores) tienen usuario de acceso en los datos de prueba.

---

## Catalogos de Habitaciones y Salones

### Tipos de Habitacion

| Tipo                 | Capacidad |
| -------------------- | --------- |
| Sencilla             | 1         |
| Doble Twin           | 2         |
| Matrimonial Standard | 3         |
| Triple Familiar      | 3         |
| Suite Ejecutiva      | 2         |
| Suite Presidencial   | 4         |
| Penthouse            | 6         |

### Ejemplo de Habitaciones Cargadas

| No  | Tipo                 | Capacidad | Estado           |
| --- | -------------------- | --------- | ---------------- |
| 101 | Sencilla             | 1         | Disponible       |
| 103 | Doble Twin           | 2         | En mantenimiento |
| 201 | Matrimonial Standard | 2         | Disponible       |
| 203 | Triple Familiar      | 3         | Disponible       |
| 301 | Suite Ejecutiva      | 2         | En mantenimiento |
| 601 | Suite Presidencial   | 4         | Disponible       |
| 701 | Penthouse            | 6         | Disponible       |

### Salones Cargados

| No  | Capacidad | Descripcion              |
| --- | --------- | ------------------------ |
| 501 | 50        | Salon de conferencias A  |
| 503 | 100       | Gran Salon Bolivar       |
| 504 | 20        | Sala de juntas Ejecutiva |
| 507 | 200       | Auditorio Principal      |
| 508 | 30        | Salon VIP Lounge         |
| 509 | 80        | Terraza de eventos       |
| 511 | 40        | Salon Multiproposito 1   |

---

## Servicios Ofrecidos

Los datos semilla incluyen 13 servicios distribuidos en las categorias del sistema:

| Servicio                            | Categoria           | Precio   |
| ----------------------------------- | ------------------- | -------- |
| Desayuno Buffet                     | Alimentos y bebidas | $35,000  |
| Botella de Vino Tinto               | Alimentos y bebidas | $95,000  |
| Cena Gourmet                        | Alimentos y bebidas | $65,000  |
| Spa Masaje Completo                 | Spa y bienestar     | $120,000 |
| Sauna y Turco                       | Spa y bienestar     | $40,000  |
| Lavado de camisas                   | Lavanderia          | $12,000  |
| Traslado Aeropuerto                 | Transporte          | $60,000  |
| Tour Ciudad Historica               | Transporte          | $150,000 |
| Netflix Premium                     | Entretenimiento     | $10,000  |
| Alquiler de Consola de Videojuegos  | Entretenimiento     | $50,000  |
| Uso de impresora/escanner           | Comunicacion        | $5,000   |
| Servicio de Ninera (por hora)       | Ninera/Kids Club    | $40,000  |
| Guia Turistico Bilingue (medio dia) | Otros               | $200,000 |

---

## Productos en Inventario

| Producto                   | Categoria           | Stock | Precio unitario |
| -------------------------- | ------------------- | ----- | --------------- |
| Cerveza Nacional           | Alimentos y bebidas | 80    | $5,000          |
| Agua Mineral 300ml         | Alimentos y bebidas | 200   | $2,000          |
| Snacks Variados            | Alimentos y bebidas | 45    | $4,500          |
| Barra de Chocolate Premium | Alimentos y bebidas | 60    | $9,000          |
| Kit Dental                 | Amenidades          | 50    | $2,500          |
| Gorro de ducha             | Amenidades          | 100   | $1,000          |
| Pantuflas desechables      | Amenidades          | 60    | $7,000          |
| Kit de Afeitar             | Papeleria           | 45    | $8,000          |
| Cloro desinfectante        | Limpieza            | 15    | $12,000         |
| Jabon liquido 5L           | Limpieza            | 10    | $55,000         |
| Resma de papel A4          | Papeleria           | 5     | $18,000         |
| Bombillo LED 12W           | Mantenimiento       | 30    | $8,500          |
| Toalla de Piscina Extra    | Textiles            | 30    | $25,000         |

---

## Estados Permitidos

Los estados son validados por check constraints en la base de datos:

| Tabla                    | Estados                                                  |
| ------------------------ | -------------------------------------------------------- |
| habitacion               | Disponible, Ocupada, En mantenimiento                    |
| salon                    | Disponible, Ocupado, En mantenimiento                    |
| reserva                  | Pendiente, Confirmada, En proceso, Cancelada, Terminada  |
| estadia                  | Activa, Finalizada, Cancelada                            |
| mantenimiento            | En mantenimiento, Finalizado, Pendiente                  |
| movimiento               | Entrada, Salida                                          |
| factura (metodo de pago) | Efectivo, Tarjeta credito, Tarjeta debito, Transferencia |

---

## Vinculos Relacionados

- [Diccionario de Datos](diccionario-datos.md)
- [Consultas SQL](../consultas-sql.md)
- [README principal](../../README.md)
