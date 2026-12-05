CREATE TABLE IF NOT EXISTS rol (
  id_rol INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE,
  descripcion VARCHAR(200) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS permiso (
  id_permiso INT AUTO_INCREMENT PRIMARY KEY,
  recurso VARCHAR(60) NOT NULL,
  accion VARCHAR(20) NOT NULL,
  UNIQUE KEY permiso_recurso_accion_uq (recurso, accion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS rol_permiso (
  id_rol INT NOT NULL,
  id_permiso INT NOT NULL,
  PRIMARY KEY (id_rol, id_permiso),
  CONSTRAINT rol_permiso_rol_fk FOREIGN KEY (id_rol) REFERENCES rol(id_rol) ON DELETE CASCADE,
  CONSTRAINT rol_permiso_permiso_fk FOREIGN KEY (id_permiso) REFERENCES permiso(id_permiso) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cargo_rol (
  id_cargo INT NOT NULL,
  id_rol INT NOT NULL,
  PRIMARY KEY (id_cargo, id_rol),
  CONSTRAINT cargo_rol_cargo_fk FOREIGN KEY (id_cargo) REFERENCES cargo(id_cargo) ON DELETE CASCADE,
  CONSTRAINT cargo_rol_rol_fk FOREIGN KEY (id_rol) REFERENCES rol(id_rol) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS configuracion_sistema (
  clave VARCHAR(80) PRIMARY KEY,
  valor VARCHAR(500) NOT NULL,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS auditoria_evento (
  id_evento BIGINT AUTO_INCREMENT PRIMARY KEY,
  request_id CHAR(36) NOT NULL,
  id_usuario INT NULL,
  accion VARCHAR(20) NOT NULL,
  recurso VARCHAR(80) NOT NULL,
  recurso_id VARCHAR(80) NULL,
  metodo VARCHAR(10) NOT NULL,
  ruta VARCHAR(255) NOT NULL,
  codigo_http SMALLINT NOT NULL,
  cambios JSON NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY auditoria_usuario_fecha_idx (id_usuario, creado_en),
  KEY auditoria_recurso_fecha_idx (recurso, creado_en),
  KEY auditoria_request_idx (request_id),
  CONSTRAINT auditoria_usuario_fk FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO rol (nombre, descripcion) VALUES
  ('administrador', 'Administración completa del sistema'),
  ('recepcion', 'Operación de recepción y reservas'),
  ('contabilidad', 'Facturación e informes financieros'),
  ('mantenimiento', 'Mantenimiento e inventario de apoyo'),
  ('auditoria', 'Consulta de auditoría');

INSERT IGNORE INTO permiso (recurso, accion)
SELECT recursos.recurso, acciones.accion
FROM (
  SELECT 'clientes' recurso UNION ALL SELECT 'personal' UNION ALL SELECT 'seguridad'
  UNION ALL SELECT 'habitaciones' UNION ALL SELECT 'salones' UNION ALL SELECT 'reservas'
  UNION ALL SELECT 'estadias' UNION ALL SELECT 'servicios' UNION ALL SELECT 'inventario'
  UNION ALL SELECT 'mantenimiento' UNION ALL SELECT 'facturacion' UNION ALL SELECT 'reportes'
  UNION ALL SELECT 'auditoria' UNION ALL SELECT 'configuracion'
) recursos
CROSS JOIN (SELECT 'read' accion UNION ALL SELECT 'create' UNION ALL SELECT 'update' UNION ALL SELECT 'delete') acciones;

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r CROSS JOIN permiso p WHERE r.nombre = 'administrador';

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre = 'recepcion'
  AND ((p.recurso IN ('clientes', 'reservas', 'estadias') AND p.accion IN ('read', 'create', 'update'))
    OR (p.recurso IN ('habitaciones', 'servicios') AND p.accion = 'read')
    OR (p.recurso = 'facturacion' AND p.accion IN ('read', 'create')));

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre = 'contabilidad'
  AND ((p.recurso = 'facturacion' AND p.accion IN ('read', 'create', 'update'))
    OR (p.recurso IN ('reportes', 'clientes', 'reservas') AND p.accion = 'read'));

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre = 'mantenimiento'
  AND ((p.recurso = 'mantenimiento' AND p.accion IN ('read', 'create', 'update'))
    OR (p.recurso IN ('habitaciones', 'salones', 'inventario') AND p.accion = 'read'));

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre = 'auditoria' AND p.recurso = 'auditoria' AND p.accion = 'read';

INSERT IGNORE INTO cargo_rol (id_cargo, id_rol)
SELECT c.id_cargo, r.id_rol FROM cargo c JOIN rol r ON r.nombre = CASE c.nombre
  WHEN 'Gerente' THEN 'administrador'
  WHEN 'Recepcionista' THEN 'recepcion'
  WHEN 'Contador' THEN 'contabilidad'
  WHEN 'Mantenimiento' THEN 'mantenimiento'
  ELSE '' END;

INSERT IGNORE INTO configuracion_sistema (clave, valor)
VALUES ('impuesto_porcentaje', '0');

ALTER TABLE reserva_salon
  MODIFY tiempo_uso INT GENERATED ALWAYS AS (CEIL(TIMESTAMPDIFF(MINUTE, tiempo_entrada, tiempo_salida) / 60)) STORED;

CREATE INDEX reserva_estado_fechas_idx ON reserva (estado, fecha_entrada, fecha_salida);
CREATE INDEX reserva_habitacion_habitacion_reserva_idx ON reserva_habitacion (id_habitacion, id_reserva);
CREATE INDEX reserva_salon_salon_horario_idx ON reserva_salon (id_salon, tiempo_entrada, tiempo_salida);
CREATE INDEX consumo_reserva_fecha_idx ON consumo (id_reserva, fecha);
CREATE INDEX factura_reserva_fecha_idx ON factura (id_reserva, fecha_emision);
CREATE INDEX mantenimiento_estado_fecha_idx ON mantenimiento (estado, fecha_reporte);
CREATE INDEX movimiento_producto_fecha_idx ON movimiento (id_producto, fecha);
