-- PMS: Property Management System
create database bd_hotel_system_pms;
use bd_hotel_system_pms;

-- Tabla: Tipo de Documento
create table tipo_documento(
	id_tipo_documento int auto_increment,
    abreviatura varchar(5) not null unique,
    nombre varchar(50) not null unique,
    constraint tipo_documento_pk primary key(id_tipo_documento)
);
insert into tipo_documento(abreviatura, nombre) values
	('CC', 'Cédula de ciudadanía'),
    ('TI', 'Tarjeta de identidad'),
    ('CE', 'Cédula de extranjera'),
    ('PAS', 'Pasaporte'),
    ('NIT', 'Número de identificación tributaria'),
    ('PEP', 'Permiso especial de permanencia'),
    ('RC', 'Registro civil'),
    ('VNM', 'Visa de negocios'),
    ('VTP', 'Visa de turismo'),
    ('OTH', 'Otro documento');

-- Tabla: Cargo
create table cargo(
	id_cargo int auto_increment,
    nombre varchar(50) not null unique,
    constraint cargo_pk primary key(id_cargo)
);
insert into cargo(nombre) values
	('Gerente'),
	('Recepcionista'),
    ('Camarera'),
    ('Mantenimiento'),
    ('Contador'),
    ('Botones'),
    ('Conductor'),
    ('Seguridad');

-- Tabla: Tipo de mantenimiento
create table tipo_mantenimiento(
	id_tipo int auto_increment,
    nombre varchar(60) not null unique,
    prioridad varchar(20) not null,
    constraint tipo_mantenimiento_pk primary key(id_tipo)
);
insert into tipo_mantenimiento(nombre, prioridad) values
	('Limpieza y saneamiento', 'Inmediata'),
    ('Comodidad', 'Media'),
    ('Suministros', 'Media'),
    ('Conectividad', 'Baja'),
    ('Funcionamiento de instalación', 'Alta'),
    ('Electricidad', 'Alta'),
    ('Plomería', 'Alta'),
    ('Carpintería', 'Baja'),
    ('Pintura', 'Media'),
    ('Jardinería', 'Baja');

-- Tabla: Categoria servicio
create table categoria_servicio(
	id_categoria int auto_increment,
    nombre varchar(60) not null unique,
    constraint categoria_servicio_pk primary key(id_categoria)
);
insert into categoria_servicio(nombre) values
	('Alimentos y bebidas'),
    ('Spa y bienestar'),
    ('Lavandería'),
    ('Transporte'),
    ('Entretenimiento'),
    ('Comunicación'),
    ('Gimnasio'),
    ('Negocios/Eventos'),
    ('Niñera/Kids Club'),
    ('Otros');

-- Tabla: Categoria producto
create table categoria_producto(
	id_categoria int auto_increment,
    nombre varchar(60) not null unique,
    constraint categoria_producto_pk primary key(id_categoria)
);
insert into categoria_producto(nombre) values
	('Alimentos y bebidas'),
    ('Amenidades'),
    ('Limpieza'),
    ('Papelería'),
    ('Mantenimiento'),
    ('Electrónicos'),
    ('Textiles'),
    ('Mobiliario'),
    ('Decoración'),
    ('Otros');

-- Tabla: Cliente
create table cliente(
	id_cliente int auto_increment,
    id_tipo_documento int not null,
    numero_documento varchar(30) not null unique,
    nombres_c varchar(100) not null,
    apellidos_c varchar(100) not null,
    sexo_c varchar(1) not null,
    telefono_c varchar(20),
    email_c varchar(100),
    direccion_c varchar(200) not null,
    nacionalidad varchar(60),
    fecha_registro date default(current_date),
    constraint cliente_sexo_c_ck check(sexo_c in('M', 'F', 'E')), -- E de empresa debido a que una empresa no tiene sexo definido
    constraint cliente_telefono_email_ck check(telefono_c is not null or email_c is not null),
    constraint cliente_id_tipo_documento_fk foreign key(id_tipo_documento) references tipo_documento(id_tipo_documento),
    constraint cliente_pk primary key(id_cliente)
);

-- Tabla: Empleado
create table empleado(
	id_empleado int auto_increment,
    nombres_e varchar(100) not null,
    apellidos_e varchar(100) not null,
    sexo_e varchar(1) not null,
    telefono_e varchar(20),
    email_e varchar(100) not null,
    id_cargo int not null,
    salario decimal(15, 2) not null,
    fecha_contratacion date not null,
    constraint empleado_sexo_e_ck check(sexo_e in('M', 'F')),
    constraint empleado_id_cargo_fk foreign key(id_cargo) references cargo(id_cargo),
    constraint empleado_pk primary key(id_empleado)
);

-- Tabla: Usuario
create table usuario(
	id_usuario int auto_increment,
    id_empleado int not null,
    username varchar(80) not null unique,
    password varchar(255) not null,
    constraint usuario_id_empleado_fk foreign key(id_empleado) references empleado(id_empleado),
    constraint usuario_pk primary key(id_usuario)
);

-- Tabla: Habitacion
create table habitacion(
	id_habitacion int not null,
    tipo varchar(60) not null,
    capacidad int not null,
    estado varchar(20) not null,
    descripcion varchar(200) not null,
    constraint habitacion_estado_ck check(estado in ('Disponible', 'Ocupada', 'En mantenimiento')),
    constraint habitacion_pk primary key(id_habitacion)
);

-- Tabla: Reserva
create table reserva(
	id_reserva int auto_increment,
    id_cliente int not null,
    id_empleado int not null,
    fecha_reserva date default (current_date) not null,
    fecha_entrada datetime not null,
    fecha_salida datetime,
    estado varchar(20) not null,
    costo_estimado decimal(15, 2) not null,
    constraint reserva_estado_ck check(estado in ('Pendiente', 'Confirmada', 'En proceso', 'Cancelada',  'Terminada')),
    constraint reserva_id_cliente_fk foreign key(id_cliente) references cliente(id_cliente),
    constraint reserva_id_empleado_fk foreign key(id_empleado) references empleado(id_empleado),
    constraint reserva_pk primary key(id_reserva)
);

-- Tabla: Relacion reserva con habitacion
create table reserva_habitacion(
	id_res_ha int auto_increment,
    id_reserva int not null,
    id_habitacion int not null,
    precio_noche decimal(15, 2) not null,
    constraint res_ha_id_reserva_habitacion unique(id_reserva, id_habitacion),
    constraint res_ha_id_reserva_fk foreign key(id_reserva) references reserva(id_reserva),
    constraint res_ha_id_habitacion_fk foreign key(id_habitacion) references habitacion(id_habitacion),
    constraint reserva_habitacion_pk primary key(id_res_ha)
);

-- Tabla: Salon
create table salon(
	id_salon int not null,
    capacidad int not null,
    estado varchar(20) not null,
    descripcion varchar(200) not null,
    constraint salon_estado_ck check(estado in ('Disponible', 'Ocupado', 'En mantenimiento')),
    constraint salon_pk primary key(id_salon)
);

-- Tabla: Relacion reserva con salon
create table reserva_salon(
	id_res_sa int auto_increment,
    id_reserva int not null,
    id_salon int not null,
    tiempo_entrada datetime not null,
    tiempo_salida datetime not null,
    tiempo_uso int generated always as (timestampdiff(hour, tiempo_entrada, tiempo_salida)) stored,
    precio_hora decimal(15, 2) not null,
    constraint res_ha_reserva_salon unique(id_reserva, id_salon),
    constraint res_sa_id_reserva_fk foreign key(id_reserva) references reserva(id_reserva),
    constraint res_sa_id_salon_fk foreign key(id_salon) references salon(id_salon),
    constraint reserva_salon_pk primary key(id_res_sa)
);

-- Tabla: Servicio
create table servicio(
	id_servicio int auto_increment,
    id_categoria int not null,
    nombre varchar(100) not null,
    precio decimal(15, 2) not null,
    descripcion varchar(200),
    constraint servicio_id_categoria_fk foreign key(id_categoria) references categoria_servicio(id_categoria),
    constraint servicio_pk primary key(id_servicio)
);

-- Tabla: Inventario
create table inventario(
	id_producto int auto_increment,
    id_categoria int not null,
    nombre varchar(100) not null,
    stock int not null default 0,
    precio_unitario decimal(15, 2) not null,
    constraint inventario_stock_ck check(stock >= 0),
    constraint inventario_id_categoria_fk foreign key(id_categoria) references categoria_producto(id_categoria),
    constraint inventario_pk primary key(id_producto)
);

-- Tabla: Estadia
create table estadia(
	id_estadia int auto_increment,
    id_reserva int not null,
    id_empleado_checkin int,
    id_empleado_checkout int,
    fecha_checkin datetime,
    fecha_checkout datetime,
    estado varchar(20) not null,
    constraint estadia_estado_ck check(estado in ('Activa', 'Finalizada', 'Cancelada')),
    constraint estadia_id_reserva_fk foreign key(id_reserva) references reserva(id_reserva),
    constraint estadia_id_empleado_checkin_fk foreign key(id_empleado_checkin) references empleado(id_empleado),
    constraint estadia_id_empleado_checkout_fk foreign key(id_empleado_checkout) references empleado(id_empleado),
    constraint estadia_pk primary key(id_estadia)
);

-- Tabla: Mantenimiento
create table mantenimiento(
	id_mantenimiento int auto_increment,
    id_habitacion int, -- Opcional si es salón
    id_salon int, -- Opcional si es habitación 
    id_tipo int not null,
    id_empleado int not null,
    descripcion varchar(200) not null,
    fecha_reporte date default(current_date),
    fecha_solucion datetime,
    estado varchar(20) not null,
    constraint mantenimiento_estado_ck check(estado in ('En mantenimiento', 'Finalizado', 'Pendiente')),
    constraint mantenimiento_id_tipo_fk foreign key(id_tipo) references tipo_mantenimiento(id_tipo),
    constraint mantenimiento_id_habitacion_fk foreign key(id_habitacion) references habitacion(id_habitacion),
    constraint mantenimiento_id_salon_fk foreign key(id_salon) references salon(id_salon),
    constraint mantenimiento_id_empleado_fk foreign key(id_empleado) references empleado(id_empleado),
    constraint mantenimiento_pk primary key(id_mantenimiento)
);

-- Tabla: Consumo
create table consumo(
	id_consumo int auto_increment,
    id_reserva int not null,
    id_estadia int, -- Solo si el consumo lo hace un huesped 
    id_servicio int, -- Opcional si es un producto
    id_producto int, -- Opcional si es un servicio
    cantidad int not null,
    fecha date default(current_date),
    constraint consumo_servicio_producto_ck check(id_servicio is not null or id_producto is not null),
    constraint consumo_id_estadia_fk foreign key(id_estadia) references estadia(id_estadia),
    constraint consumo_id_reserva_fk foreign key(id_reserva) references reserva(id_reserva),
    constraint consumo_id_servicio_fk foreign key(id_servicio) references servicio(id_servicio),
    constraint consumo_id_inventario_fk foreign key(id_producto) references inventario(id_producto),
    constraint consumo_pk primary key(id_consumo)
);

-- Tabla: Movimientos inventario
create table movimiento(
	id_movimiento int auto_increment,
    id_producto int not null,
    id_empleado int not null,
    tipo varchar(10) not null,
    cantidad int not null,
    fecha date default(current_date),
    constraint movimiento_tipo_ck check(tipo in ('Entrada', 'Salida')),
    constraint movimiento_id_producto_fk foreign key(id_producto) references inventario(id_producto),
    constraint movimiento_id_empleado_fk foreign key(id_empleado) references empleado(id_empleado),
    constraint movimiento_pk primary key(id_movimiento)
);

-- Tabla: Factura
create table factura(
	id_factura int auto_increment,
    id_reserva int not null,
    id_empleado int not null,
    fecha_emision date default(current_date),
    subtotal decimal(15, 2) not null,
    impuestos decimal(15, 2) not null,
    total decimal(15, 2) generated always as (subtotal + impuestos) stored,
    metodo_pago varchar(30) not null,
    constraint factura_metodo_pago_ck check(metodo_pago in ('Efectivo', 'Tarjeta crédito', 'Tarjeta débito', 'Transferencia')),
    constraint factura_id_reserva_fk foreign key(id_reserva) references reserva(id_reserva),
    constraint factura_id_empleado_fk foreign key(id_empleado) references empleado(id_empleado),
    constraint factura_pk primary key(id_factura)
);

-- Tabla: Detalle Factura
create table detalle_factura(
	id_detalle int auto_increment,
    id_factura int not null,
    id_consumo int, -- Se llena si el usuario realizo algun tipo de consumo
    id_res_ha int, -- Si el cliente reservo una habitación
    id_res_sa int, -- Si el cliente reservo un salón
    concepto varchar(100) not null,
    cantidad int not null,
    precio_unitario decimal(15, 2) not null,
    subtotal decimal(15, 2) generated always as (cantidad * precio_unitario) stored,
    constraint detalle_res_ha_sa_consumo_ck check(id_consumo is not null or id_res_ha is not null or id_res_sa is not null),
    constraint detalle_id_res_ha_fk foreign key(id_res_ha) references reserva_habitacion(id_res_ha),
    constraint detalle_id_res_sa_fk foreign key(id_res_sa) references reserva_salon(id_res_sa),
    constraint detalle_id_factura_fk foreign key(id_factura) references factura(id_factura),
    constraint detalle_id_consumo_fk foreign key(id_consumo) references consumo(id_consumo),
    constraint detalle_factura_pk primary key(id_detalle)
);

-- trigger (Disparadores)
delimiter // 
create trigger tg_actualizar_stock -- Actualizar el stock 
after insert on movimiento -- En que tabla y cuando 
for each row 
begin 
	if new.tipo = 'Entrada' then
		update inventario
        set stock = stock + new.cantidad
        where id_producto = new.id_producto;
	else 
		update inventario
        set stock = stock - new.cantidad
        where id_producto = new.id_producto;
	end if;
end //
delimiter ;