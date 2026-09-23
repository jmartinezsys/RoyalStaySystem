-- PMS: Property Management System
-- Poblar Base de Datos 
use bd_hotel_system_pms;

-- Tabla: Cliente 
insert into cliente(id_tipo_documento, numero_documento, nombres_c, apellidos_c, sexo_c, telefono_c, email_c, direccion_c, nacionalidad) values
(1, '10102020', 'Juan David', 'Pérez Ruiz', 'M', '3109876534', null, 'Calle 45 #12-30, Medellin', 'Colombiana'),
(1, '5244455', 'Elena Maria', 'Gómez', 'F', null, 'elena.gomez@hotmail.com', 'Carrera 7 #100-20, Bogotá', 'Colombiana'),
(4, 'P-990877', 'John', 'Doe', 'M', '1555666777', null, '5th Avenue, NY', 'Estadounidense'),
(4, 'PASS2244', 'Marie Amber', 'Dubois Petit', 'F', '331223354', 'm.dubois@science.fr', 'Rue de la Paix, Paris', 'Francesa'),
(3, 'CE-12346', 'Ricardo', 'Darin', 'M', '549112233', null, 'Av Corrietes, Buenos Aires', 'Argentina'),
(1, '10434059', 'Sofía Andrea', 'Monrroy', 'F', '3124449950', 'sofia.m@gmail.com', 'Calle Luna 15, Barranquilla', 'Colombiana'),
(1, '79888922', 'Luis Andrés', 'Diaz', 'M', null, 'lucho.d@outlook.co', 'Carrera 50, Riohacha', 'Colombiana'),
(4, 'MEX-8822', 'Ximena', 'Navarrete Andrade', 'F', null, 'ximena.n@hotmail.com', 'Paseo de la Reforma, CDMX', 'Mexicana'),
(2, '20250001', 'Mateo', 'García', 'M', '3156667788', null, 'Transversal 5, Cali', 'Colombiana'),
(1, '11112222', 'Isabella', 'Santos Rodriguez', 'F', '3001112233', 'isabella.s@empresa.co', 'Calle 80, Cartagena', 'Colombiana'),
(4, 'UK-554433', 'James', 'Bond', 'M', null, 'jb007@mi6.uk', 'London Bridge 1', 'Británica'),
(3, 'CE-99001', 'Antonio', 'Banderas Madera', 'M', '34912233', 'antonio.b@outlook.co', 'Plaza Mayor, Madrid', 'Española'),
(5, '98345672-2', 'Fundación fé y vida', 'ONG', 'E', '6056667678', 'admin@fundavida.org', 'Av. San Martín, Cartagena', 'Colombiana'),
(1, '102030403', 'Valeria', 'Rios Vargas', 'F', '3101234567', 'valeriarios.v@hotmail.com', 'Calle 10 # 5-20, Bogotá', 'Colombiana'),
(4, 'P8877654', 'Sarah', 'Jenkins', 'F', '10058493788', 's.jenkins@gmail.com', '123 Maple St, NY', 'Estadounidense'),
(4, 'P1122344', 'Oliver', 'Tremblay', 'M', null , 'otremblay@email.us', 'Rue Saint-Denis, Montrail', 'Canadiense'),
(5, '8102203030-4', 'Constructora Apex', 'S.A', 'E', '60024445566', 'gerencia@apex.co', 'Cra 100, Cali', 'Colombiana'),
(3, 'CE667788', 'Hans', 'Müller', 'M', '4915201234567', 'hans.m@mail.de', 'Mitte, Berlin', 'Alemana');

-- Tabla: Empleado 
insert into empleado(nombres_e, apellidos_e, sexo_e, telefono_e, email_e, id_cargo, salario, fecha_contratacion) values
('Andrés', 'Mendoza', 'M', '3104445566', 'andres.m@hotel.com', 1, 5000000, '2022-01-01'),
('Lucía', 'Fernández', 'F', '3207778899', 'lucia.f@hotel.com', 2, 1800000, '2024-02-01'),
('Pedro', 'Infante', 'M', '3001112222', 'pedro.i@hotel.com', 2, 1800000, '2024-02-01'),
('Marta', 'Sánchez', 'F', null, 'marta.s@hotel.com', 3, 1300000, '2023-03-01'),
('Rosa', 'Melano', 'F', '3119998877', 'rosa.m@hotel.com', 3, 1300000, '2022-03-01'),
('Roberto', 'Gómez', 'M', '3158889900', 'roberto.g@hotel.com', 4, 1500000, '2024-02-15'),
('Carlos', 'Slim', 'M', null, 'carlos.s@hotel.com', 5, 3500000, '2024-01-10'),
('Jaime', 'Duque', 'M', '3125556677', 'jaime.d@hotel.com', 6, 1200000, '2024-04-01'),
('Fernando', 'Alonso', 'M', '3101110011', 'fernando.a@hotel.com', 7, 1600000, '2024-03-20'),
('Sara', 'Conor', 'F', null, 'sara.c@hotel.com', 8, 1700000, '2024-01-05'),
('Jorge', 'Ruiz', 'M', '3115556677', 'jruiz@hotel.com', 4, 1800000, '2023-05-05'),
('Mónica', 'Gil', 'F', '3101239876', 'mgil@hotel.com', 8, 1600000, '2023-09-01'),
('Roberto', 'Gómez', 'M', '3001112233', 'rgomez@hotel.com', 1, 6000000, '2023-01-15'),
('Patricia', 'Londoño', 'F', '3102223344', 'plondono@hotel.com', 2, 2000000, '2023-02-01');

-- Tabla: Usuario (Solo los empleados que sean Gerentes, Recepcionistas y Contadores)
insert into usuario(id_empleado, username, password) values
(1, 'amendoza_admin', 'scrypt_hash_1'),
(2, 'lfernandez_recep', 'scrypt_hash_2'),
(3, 'pinfante_recep', 'scrypt_hash_3'),
(7, 'cslim_cont', 'scrypt_hash_4'),
(13, 'rgomez_admin', 'hash_pass_01'),
(14, 'cdiaz_recep', 'hash_pass_03');


-- Tabla: Habitaciones
insert into habitacion(id_habitacion, tipo, capacidad, estado, descripcion) values
(101, 'Sencilla', 1, 'Disponible', 'Cama individual, ventilador'),
(102, 'Sencilla', 1, 'Disponible', 'Cama individual, ventilador'),
(103, 'Doble Twin', 2, 'En mantenimiento', 'Dos camas sencillas, aire acondicionado'),
(104, 'Doble Twin', 2, 'Disponible', 'Dos camas sencillas, vista interna'),
(105, 'Doble Twin', 2, 'En mantenimiento', 'Una cama doble, vista al exterior'),
(106, 'Doble Twin', 2, 'Disponible', 'Estilo japones, dos fotones, climatizacion incluida'),
(201, 'Matrimonial Standard', 2, 'Disponible', 'Cama King, TV 50 pulgadas'),
(202, 'Matrimonial Standard', 2, 'En mantenimiento', 'Cama King, aire acondicionado, baño moderno'),
(203, 'Triple Familiar', 3, 'Disponible', 'Cama doble + cama sencilla'),
(204, 'Triple Familiar', 3, 'Disponible', 'Tres camas sencillas'),
(301, 'Suite Ejecutiva', 2, 'En mantenimiento', 'Mini bar, Jacuzzi, balcón'),
(302, 'Suite Ejecutiva', 2, 'Disponible', 'Mini bar, vista a la ciudad'),
(601, 'Suite Presidencial', 4, 'Disponible', 'Dos ambientes, oficina, sala de estar'),
(602, 'Suite Presidencial', 4, 'En mantenimiento', 'Jacuzzi privado, terraza, dos camas King'),
(701, 'Penthouse', 6, 'Disponible', 'Último piso completo, piscina privada');

-- Tabla: Salones
insert into salon(id_salon, capacidad, estado, descripcion) values
(501, 50, 'Disponible', 'Salón de conferencias A'),
(502, 50, 'Disponible', 'Salón de conferencias B'),
(503, 100, 'En mantenimiento', 'Gran Salón Bolivar'),
(504, 20, 'Disponible', 'Sala de juntas Ejecutiva'),
(505, 15, 'En mantenimiento', 'Sala de coworking 1'),
(506, 15, 'Disponible', 'Sala de coworking 2'),
(507, 200, 'Disponible', 'Auditorio Principal'),
(508, 30, 'Disponible', 'Salón VIP Lounge'),
(509, 80, 'Disponible', 'Terraza de eventos'),
(510, 40, 'En mantenimiento', 'Salón de proyecciones'),
(511, 40, 'Disponible', 'Salón Multipropósito 1'),
(512, 40, 'Disponible', 'Salón Multipropósito 2');

-- Tabla: Servicio
insert into servicio(id_categoria, nombre, precio, descripcion) values
(1, 'Desayuno Buffet', 35000, 'Acceso completo de 7am a 10am'),
(1, 'Botella de Vino Tinto', 95000, 'Reserva de la casa'),
(1, 'Cena Gourmet', 65000, 'Plato fuerte, entrada y bebida'),
(2, 'Spa Masaje Completo', 120000, '1 hora de masaje sueco'),
(2, 'Sauna y Turco', 40000, 'Uso de zonas húmedas por 2 horas'),
(3, 'Lavado de camisas', 12000, 'Por unidad'),
(4, 'Traslado Aeropuerto', 60000, 'Vehículo privado'),
(4, 'Tour Ciudad Histórica', 150000, 'Guía bilingüe por 4 horas'),
(5, 'Netflix Premium', 10000, 'Acceso por estadía'),
(5, 'Alquiler de Consola de Videojuegos', 50000, 'Por 24 horas'),
(7, 'Uso de impresora/scanner', 5000, 'Por cada 10 páginas'),
(9, 'Servicio de Niñera (Por hora)', 40000, 'Personal calificado'),
(10, 'Guía Turístico Bilingüe (Medio día)', 200000, 'Tour centro histórico');

-- Tabla: Inventario
insert into inventario(id_categoria, nombre, stock, precio_unitario) values
(1, 'Cerveza Nacional', 80, 5000),
(1, 'Agua Mineral 300ml', 200, 2000),
(1, 'Snacks Variados', 45, 4500),
(1, 'Barra de Chocolate Premium', 60, 9000),
(2, 'Kit Dental', 50, 2500),
(2, 'Gorro de ducha', 100, 1000),
(2, 'Pantuflas desechables', 60, 7000),
(4, 'Kit de Afeitar', 45, 8000),
(3, 'Cloro desinfectante', 15, 12000),
(3, 'Jabón líquido 5L', 10, 55000),
(4, 'Resma de papel A4', 5, 18000),
(5, 'Bombillo LED 12W', 30, 8500),
(9, 'Toalla de Piscina Extra', 30, 25000); 

-- Tabla: Reserva 
insert into reserva(id_cliente, id_empleado, fecha_entrada, fecha_salida, estado, costo_estimado) values
(1, 2, '2026-05-01 14:00:00', '2026-05-05 12:00:00', 'En proceso', 600000),
(2, 3, '2026-04-25 15:00:00', '2026-04-28 11:00:00', 'Terminada', 450000),
(3, 2, '2026-05-10 13:00:00', '2026-05-15 12:00:00', 'Confirmada', 1200000),
(13, 14, '2026-05-02 08:00:00', '2026-05-02 18:00:00', 'En proceso', 800000), 
(4, 3, '2026-04-20 14:00:00', '2026-04-22 12:00:00', 'Terminada', 300000),
(5, 14, '2026-05-20 14:00:00', '2026-05-25 11:00:00', 'Pendiente', 750000),
(6, 2, '2026-05-01 16:00:00', '2026-05-03 12:00:00', 'En proceso', 400000),
(17, 3, '2026-06-01 07:00:00', '2026-06-03 18:00:00', 'Confirmada', 2500000), 
(8, 2, '2026-04-10 14:00:00', '2026-04-12 12:00:00', 'Cancelada', 0),
(10, 14, '2026-05-02 10:00:00', '2026-05-04 12:00:00', 'En proceso', 550000),
(9, 2, '2026-05-01 15:00:00', '2026-05-04 11:00:00', 'En proceso', 650000),  
(11, 14, '2026-04-28 14:00:00', '2026-05-02 12:00:00', 'Terminada', 3200000), 
(12, 3, '2026-05-15 13:00:00', '2026-05-20 11:00:00', 'Confirmada', 1800000), 
(15, 2, '2026-04-10 16:00:00', '2026-04-15 10:00:00', 'Terminada', 950000),  
(16, 3, '2026-05-02 09:00:00', '2026-05-05 12:00:00', 'En proceso', 450000), 
(18, 14, '2026-06-10 14:00:00', '2026-06-25 12:00:00', 'Confirmada', 4500000), 
(13, 14, '2026-05-05 08:00:00', '2026-05-05 18:00:00', 'Confirmada', 1200000), 
(4, 2, '2026-05-02 18:00:00', '2026-05-06 11:00:00', 'En proceso', 1500000);  

-- Reservar habitación
insert into reserva_habitacion(id_reserva, id_habitacion, precio_noche) values
(1, 101, 150000),
(2, 201, 250000),
(3, 601, 800000),
(5, 102, 150000),
(6, 203, 300000),
(7, 104, 200000),
(8, 701, 1500000),
(9, 302, 450000),
(10, 204, 275000),
(11, 106, 180000), 
(12, 601, 800000), 
(13, 302, 450000), 
(14, 204, 275000), 
(15, 101, 150000), 
(16, 701, 1500000),
(18, 201, 250000); 

-- Reservar Salón 
insert into reserva_salon(id_reserva, id_salon, tiempo_entrada, tiempo_salida, precio_hora) values
(4, 501, '2026-05-02 08:00:00', '2026-05-02 18:00:00', 80000),
(8, 507, '2026-06-01 07:00:00', '2026-06-03 18:00:00', 150000),
(12, 504, '2026-04-29 10:00:00', '2026-04-29 14:00:00', 100000),
(17, 502, '2026-05-05 08:00:00', '2026-05-05 18:00:00', 90000);

-- Tabla: Estadia 
insert into estadia(id_reserva, id_empleado_checkin, id_empleado_checkout, fecha_checkin, fecha_checkout, estado) values
(1, 2, null, '2026-05-01 14:15:00', null, 'Activa'),
(2, 3, 14, '2026-04-25 15:10:00', '2026-04-28 10:45:00', 'Finalizada'),
(4, 14, null, '2026-05-02 07:50:00', null, 'Activa'),
(5, 3, 2, '2026-04-20 14:30:00', '2026-04-22 11:30:00', 'Finalizada'),
(7, 2, null, '2026-05-01 16:05:00', null, 'Activa'),
(10, 14, null, '2026-05-02 10:10:00', null, 'Activa'),
(11, 2, null, '2026-05-01 15:30:00', null, 'Activa'),
(12, 14, 3, '2026-04-28 14:15:00', '2026-05-02 11:45:00', 'Finalizada'),
(14, 3, 2, '2026-04-10 16:20:00', '2026-04-15 09:30:00', 'Finalizada'),
(15, 3, null, '2026-05-02 09:10:00', null, 'Activa'),
(18, 2, null, '2026-05-02 18:05:00', null, 'Activa');

-- Tabla: Consumo
insert into consumo(id_reserva, id_estadia, id_servicio, id_producto, cantidad, fecha) values
(1, 1, 1, null, 2, '2026-05-02'), -- Desayuno Buffet
(1, 1, null, 1, 3, '2026-05-01'), -- Cerveza Nacional
(2, 2, 4, null, 1, '2026-04-26'), -- Spa Masaje
(2, 2, null, 4, 2, '2026-04-26'), -- Chocolate Premium
(4, 3, 11, null, 5, '2026-05-02'), -- Impresora (evento empresa)
(5, 4, 3, null, 2, '2026-04-21'), -- Cena Gourmet
(7, 5, null, 2, 4, '2026-05-01'), -- Agua Mineral
(7, 5, 5, null, 1, '2026-05-02'), -- Sauna y Turco
(10, 6, 9, null, 1, '2026-05-02'), -- Netflix Premium
(10, 6, null, 3, 2, '2026-05-02'), -- Snacks
(11, 7, 1, null, 1, '2026-05-02'), -- Desayuno Buffet (Mateo)
(11, 7, null, 1, 4, '2026-05-01'), -- Cerveza Nacional (Mateo)
(12, 8, 2, null, 2, '2026-04-29'), -- Botella de Vino Tinto x2 (James Bond)
(12, 8, 4, null, 1, '2026-04-30'), -- Spa Masaje Completo (James Bond)
(12, 8, 7, null, 1, '2026-05-02'), -- Traslado Aeropuerto (James Bond)
(14, 9, 12, null, 4, '2026-04-12'), -- Niñera 4 horas (Sarah Jenkins)
(14, 9, null, 7, 2, '2026-04-11'), -- Pantuflas (Sarah)
(15, 10, 10, null, 1, '2026-05-02'); -- Consola Videojuegos (Oliver)

-- Tabla: Mantenimiento 
insert into mantenimiento(id_habitacion, id_salon, id_tipo, id_empleado, descripcion, estado, fecha_solucion) values
(103, null, 5, 6, 'Reparación de aire acondicionado', 'En mantenimiento', null),
(105, null, 7, 11, 'Fuga de agua en lavamanos', 'En mantenimiento', null),
(202, null, 9, 6, 'Pintura descascarada en pared principal', 'Pendiente', null),
(null, 503, 6, 11, 'Cambio de panel eléctrico', 'Pendiente', null),
(301, null, 2, 6, 'Limpieza profunda de alfombras', 'Finalizado', '2026-05-01 17:00:00'),
(602, null, 6, 11, 'Cambio de instalaciones electricas por corto circuito', 'Finalizado', '2026-04-23 08:00:00');

-- Tabla: Movimiento de inventario
insert into movimiento(id_producto, id_empleado, tipo, cantidad) values
(1, 1, 'Entrada', 100),
(1, 2, 'Salida', 3),
(2, 1, 'Entrada', 250),
(2, 2, 'Salida', 4),
(3, 1, 'Entrada', 50),
(3, 14, 'Salida', 2),
(4, 1, 'Entrada', 80),
(4, 3, 'Salida', 2),
(11, 7, 'Entrada', 1),
(12, 6, 'Salida', 2);

-- Tabla: Factura 
insert into factura(id_reserva, id_empleado, subtotal, impuestos, metodo_pago) values
(2, 14, 888000, 168720, 'Tarjeta crédito'),
(5, 2, 430000, 81700, 'Transferencia'),
(12, 3, 3970000, 754300, 'Tarjeta crédito'),
(14, 3, 1549000, 294310, 'Tarjeta crédito');

-- Tabla: Detalle factura
-- Factura 1 (Reserva 2)
insert into detalle_factura(id_factura, id_consumo, id_res_ha, id_res_sa, concepto, cantidad, precio_unitario) values
(1, null, 2, null, 'Estadía Habitación 201 (3 noches)', 3, 250000), -- 750,000
(1, 3, null, null, 'Spa Masaje Completo', 1, 120000), -- 120,000
(1, 4, null, null, 'Barra de Chocolate Premium', 2, 9000); -- 18,000

-- Factura 2 (Reserva 5)
insert into detalle_factura(id_factura, id_consumo, id_res_ha, id_res_sa, concepto, cantidad, precio_unitario) values
(2, null, 4, null, 'Estadía Habitación 102 (2 noches)', 2, 150000), -- 300,000
(2, 6, null, null, 'Cena Gourmet', 2, 65000); -- 130,000

-- Factura 3 (Reserva 12)
insert into detalle_factura(id_factura, id_consumo, id_res_ha, id_res_sa, concepto, cantidad, precio_unitario) values
(3, null, 12, null, 'Estadía Suite Presidencial (4 noches)', 4, 800000),
(3, null, null, 3, 'Uso Sala de Juntas (4 horas)', 4, 100000),
(3, 13, null, null, 'Botella de Vino Tinto Premium', 2, 95000),
(3, 15, null, null, 'Traslado Aeropuerto VIP', 1, 60000);

-- Factura 4 (Reserva 14)
insert into detalle_factura(id_factura, id_consumo, id_res_ha, id_res_sa, concepto, cantidad, precio_unitario) values
(4, null, 14, null, 'Estadía Triple Familiar (5 noches)', 5, 275000),
(4, 16, null, null, 'Servicio de Niñera (Horas)', 4, 40000),
(4, 17, null, null, 'Pantuflas desechables', 2, 7000);