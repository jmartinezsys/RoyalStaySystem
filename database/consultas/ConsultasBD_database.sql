-- PMS: Property Management System
-- Consultas a la Base de Datos 
use bd_hotel_system_pms;

-- Categoria 1: Consultas Básicas
-- ================================================
-- 1. Listar todas las habitaciones de tipo 'Suite Ejecutiva' o 'Suite Presidencial' que tengan 
-- un precio por noche superior a $400,000, ordenadas de la más cara a la más barata.
select ha.tipo, rha.precio_noche
from habitacion ha
inner join reserva_habitacion rha on ha.id_habitacion=rha.id_habitacion
where ha.tipo like 'Suite%' and rha.precio_noche > 400000
order by 2 desc;

-- 2. Mostrar los clientes extranjeros (nacionalidad diferente a la 'Colombiana') que tengan registrado 
-- un correo electrónico. Visualizar nombre completo y nacionalidad.
select cl.nombres_c, cl.apellidos_c, cl.nacionalidad
from cliente cl
where cl.nacionalidad != 'Colombiana' and cl.email_c is not null;

-- 3. Visualizar los empleados y sus cargos. Mostrar el nombre, apellido y el nombre del cargo 
-- para todos los empleados contratados en el año 2024.
select emp.nombres_e, emp.apellidos_e, c.nombre
from empleado emp
inner join cargo c on emp.id_cargo=c.id_cargo
where emp.fecha_contratacion like '2024%';

-- 4. Listar los mantenimientos pendientes. Mostrar el número de habitación, 
-- la descripción del problema y la prioridad del mantenimiento, ordenados por prioridad de forma descendente.
select ma.id_habitacion as numero, ma.descripcion, tip_m.prioridad 
from tipo_mantenimiento tip_m
inner join mantenimiento ma on ma.id_tipo=tip_m.id_tipo
where estado = 'Pendiente' and ma.id_habitacion is not null
order by case tip_m.prioridad
    when 'Inmediata' then 4
    when 'Alta' then 3
    when 'Media' then 2
    when 'Baja' then 1
    else 0
end desc;

-- 5. Inventario con existencias por debajo de 50 unidades. mostrar nombre del 
-- producto, categoria y stock, ordenado descendentemente por cantidad.
select inv.nombre, cat_p.nombre, inv.stock
from categoria_producto cat_p
inner join inventario inv on inv.id_categoria=cat_p.id_categoria
where inv.stock < 50
order by 3 desc;

-- Categoria 2: Funciones Agregadas
-- ================================================
-- 6. Mostrar clientes a los que se han realizado facturaciones. Mostrar el tipo de documento, el numero de documento, nombre del cliente y 
-- el total acumulado de sus facturas, ordenado ascendentemente por el nombre del cliente.
select tip_d.abreviatura, cl.numero_documento, cl.nombres_c, cl.apellidos_c, sum(f.total) as total_acumulado
from tipo_documento tip_d
inner join cliente cl on tip_d.id_tipo_documento=cl.id_tipo_documento
inner join reserva r on r.id_cliente=cl.id_cliente
inner join factura f on f.id_reserva=r.id_reserva
group by tip_d.abreviatura, cl.numero_documento, cl.nombres_c, cl.apellidos_c
order by  cl.nombres_c, cl.apellidos_c;

-- 7. Mostrar cargos a los que se han asignado empleados, mostrar el nombre del cargo y el gasto total en nómina por cada cargo,
-- ordenado descendentemente por el valor total.
select c.nombre, sum(emp.salario) as total_nomina_cargo
from cargo c 
inner join empleado emp on c.id_cargo=emp.id_cargo
group by c.nombre 
order by 2 desc; 

-- 8. Mostrar categorías de productos que han tenido movimientos de inventario, mostrar el nombre de la categoría y el stock total disponible,
-- ordenado ascendentemente por el nombre de la categoría.
select cat_p.nombre as categoria, sum(inv.stock) as total_stock
from categoria_producto cat_p
inner join inventario inv on inv.id_categoria=cat_p.id_categoria
inner join movimiento m on m.id_producto=inv.id_producto
group by cat_p.nombre
order by cat_p.nombre;

-- 9. Analisis de nomina por cargo. El esquema no contiene un indicador de empleado activo;
-- se incluyen todos los empleados asignados y se muestran los cargos con dos o mas empleados.
select c.nombre, count(emp.id_empleado) as cantidad_empleados, avg(emp.salario) as promedio, min(emp.salario) as salario_base, sum(emp.salario) as costo_total_nomina
from cargo c 
inner join empleado emp on emp.id_cargo=c.id_cargo
group by c.nombre
having cantidad_empleados >= 2
order by cantidad_empleados desc;

-- 10. Desempeño de Inventario y valorización de bodega.
-- Calcula el valor total de la mercancía en stock multiplicando stock por precio, y ordenarlo de manera ascendente por la cantidad de productos.
select cat_p.nombre as categoria, count(inv.id_producto) as tipo_producto, sum(inv.stock) as unidades_totales, sum(inv.stock * inv.precio_unitario) as valor_monetario
from categoria_producto cat_p 
inner join inventario inv on inv.id_categoria=cat_p.id_categoria
group by cat_p.nombre
order by tipo_producto;

-- Categoria 3: Agrupaciones de registro
-- ================================================
-- 11. Resumen de Facturación por Método de Pago y Fecha. Mostrar las transacciones realizadas, el subtotal acumulado,
-- la suma de todos los impuestos y el total recaudado para cada metodo de pago. Ordenado desendentemente por el total recaudado
select f.metodo_pago, count(*) as transacciones, sum(f.subtotal) as base_iva, sum(f.impuestos) as total_impuestos, sum(f.total) as total_recaudado
from factura f
group by f.metodo_pago
order by total_recaudado desc;

-- 12. Rendimiento operativo de reservas por tipo de habitación y estado actual.
-- Mostrar la categoría de la habitación, el estado y la cantidad de pedidos realizados, ordenado ascendentemente por cantidad de reservas.
select hab.tipo, r.estado, count(r.id_reserva) as cantidad_reservas
from habitacion hab
inner join reserva_habitacion res_h on hab.id_habitacion=res_h.id_habitacion
inner join reserva r on r.id_reserva=res_h.id_reserva
group by hab.tipo, r.estado
order by cantidad_reservas;

-- 13. Cantidad de productos gestionados por cada empleado en inventario.
-- Mostrar nombre del empleado, cargo y número de productos distintos que ha movido, ordenado descendentemente por cantidad.
select emp.nombres_e, emp.apellidos_e, c.nombre, count(distinct m.id_producto) as productos_gestionados
from cargo c 
inner join empleado emp on emp.id_cargo=c.id_cargo 
inner join movimiento m on m.id_empleado=emp.id_empleado
group by emp.nombres_e, emp.apellidos_e, c.nombre
order by productos_gestionados desc;

-- 14. Promedio de costo de reservas agrupado por nacionalidad del cliente.
-- Mostrar la nacionalidad y el promedio de ingresos estimados, ordenado por promedio ascendentemente.
select cl.nacionalidad, avg(r.costo_estimado) as promedio
from reserva r
inner join cliente cl on cl.id_cliente=r.id_cliente
group by cl.nacionalidad
order by 2; 

-- 15. Distribución de facturación por género de cliente y método de pago.
-- Mostrar sexo, método y suma total.
select cl.sexo_c, f.metodo_pago, sum(f.total) as total
from cliente cl 
inner join reserva r on r.id_cliente=cl.id_cliente
inner join factura f on f.id_reserva=r.id_reserva
group by cl.sexo_c, f.metodo_pago;

-- Categoria 4: Sub-Consultas
-- ================================================
-- 16. Clientes internacionales que han pagado facturas por encima del promedio general de facturación. Mostrar el nombre completo del cliente y su nacionalidad.
select cl.nombres_c, cl.apellidos_c, cl.nacionalidad
from cliente cl
where cl.nacionalidad != 'Colombiana' and cl.id_cliente in (
	select r.id_cliente
    from reserva r 
    inner join factura f on r.id_reserva=f.id_reserva
    where f.total > (
		select avg(f.total)
        from factura f
    )
);

-- 17. Producto de la categoría 'Alimentos' con más movimientos de salida.
-- Mostrar el nombre del producto y el total de salidas.
select inv.nombre, sum(m.cantidad) as total_salidas
from categoria_producto cat_p
inner join inventario inv on cat_p.id_categoria=inv.id_categoria 
inner join movimiento m on inv.id_producto=m.id_producto
where cat_p.nombre like 'Alimentos%' and m.tipo = 'Salida'
group by inv.nombre
having sum(m.cantidad) = (
	select max(t.total)
    from (
		select sum(m.cantidad) as total
		from categoria_producto cat_p
		inner join inventario inv on cat_p.id_categoria=inv.id_categoria 
		inner join movimiento m on inv.id_producto=m.id_producto
		where cat_p.nombre like 'Alimentos%' and m.tipo = 'Salida'
		group by inv.id_producto
    ) as t
);

-- 18. Servicio con mayor impuesto asignado proporcionalmente en facturas pagadas con tarjeta.
-- La factura guarda impuestos a nivel de factura; se distribuyen según el subtotal de cada concepto.
select cat_s.nombre, s.nombre,
       sum(case when f.subtotal > 0 then f.impuestos * det_f.subtotal / f.subtotal else 0 end) as impuestos_asignados
from categoria_servicio cat_s
inner join servicio s on cat_s.id_categoria=s.id_categoria
inner join consumo c on c.id_servicio=s.id_servicio 
inner join detalle_factura det_f on det_f.id_consumo=c.id_consumo
inner join factura f on det_f.id_factura=f.id_factura
where f.metodo_pago like 'Tarjeta%'
group by cat_s.nombre, s.nombre
having impuestos_asignados = (
    select max(t.impuestos_asignados)
    from (
        select sum(case when f.subtotal > 0 then f.impuestos * det_f.subtotal / f.subtotal else 0 end) as impuestos_asignados
		from categoria_servicio cat_s
		inner join servicio s on cat_s.id_categoria=s.id_categoria
		inner join consumo c on c.id_servicio=s.id_servicio 
		inner join detalle_factura det_f on det_f.id_consumo=c.id_consumo
		inner join factura f on det_f.id_factura=f.id_factura
		where f.metodo_pago like 'Tarjeta%'
        group by cat_s.nombre, s.nombre
    ) as t 
);

-- 19. Producto(s) de Limpieza con el precio unitario más alto.
-- Mostrar categoria, nombre del producto y precio.
select cat_p.nombre, inv.nombre, inv.precio_unitario
from categoria_producto cat_p
inner join inventario inv on inv.id_categoria=cat_p.id_categoria
where cat_p.nombre like 'Limpieza' 
group by cat_p.nombre, inv.nombre, inv.precio_unitario
having inv.precio_unitario = (
	select max(t.precio)
    from (
		select inv.precio_unitario as precio 
		from categoria_producto cat_p
		inner join inventario inv on inv.id_categoria=cat_p.id_categoria
		where cat_p.nombre = 'Limpieza'
        group by cat_p.nombre, inv.nombre, inv.precio_unitario
	) as t 
); 

-- 20. Año de contratación en el que ingresaron más empleados con el cargo de 'Recepcionista'.
-- Mostrar el año y el conteo de ingresos.
select year(emp.fecha_contratacion) as fecha_contratacion, count(emp.id_empleado) as ingresos
from empleado emp 
inner join cargo c on c.id_cargo=emp.id_cargo
where c.nombre = 'Recepcionista'
group by year(emp.fecha_contratacion)
having count(emp.id_empleado) = (
	select max(t.ingresos)
    from (
		select count(emp.id_empleado) as ingresos 
		from empleado emp 
		inner join cargo c on c.id_cargo=emp.id_cargo
		where c.nombre = 'Recepcionista'
		group by year(emp.fecha_contratacion)
    ) as t 
);
