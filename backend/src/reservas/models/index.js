const { query, transaction } = require('../../../config/database');

function dateRange(start, end) {
  const from = new Date(start);
  const to = new Date(end);
  if (Number.isNaN(from.valueOf()) || Number.isNaN(to.valueOf()) || to <= from) {
    throw Object.assign(new Error('La salida debe ser posterior a la entrada'), {
      statusCode: 400,
    });
  }
}

exports.findAll = async ({ limit = 50, page = 1, q = '' } = {}) => {
  const safeLimit = Math.min(200, Math.max(1, Number.parseInt(limit, 10) || 50));
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const term = String(q).trim().slice(0, 100);
  const filter = term ? 'WHERE CAST(r.id_reserva AS CHAR) LIKE ? OR r.estado LIKE ?' : '';
  const values = term ? [`%${term}%`, `%${term}%`] : [];
  const [rows, count] = await Promise.all([
    query(
      `SELECT r.*, c.nombres_c, c.apellidos_c, c.numero_documento,
              GROUP_CONCAT(DISTINCT rh.id_habitacion ORDER BY rh.id_habitacion) AS habitaciones
       FROM reserva r JOIN cliente c ON c.id_cliente = r.id_cliente
       LEFT JOIN reserva_habitacion rh ON rh.id_reserva = r.id_reserva
       ${filter} GROUP BY r.id_reserva ORDER BY r.fecha_entrada DESC LIMIT ? OFFSET ?`,
      [...values, safeLimit, (safePage - 1) * safeLimit],
    ),
    query(`SELECT COUNT(*) AS total FROM reserva r ${filter}`, values),
  ]);
  return { rows, total: Number(count[0].total), page: safePage, limit: safeLimit };
};

exports.findById = async (id) => {
  const rows = await query(
    `SELECT r.*, c.nombres_c, c.apellidos_c,
     (SELECT JSON_ARRAYAGG(JSON_OBJECT('id_habitacion', rh.id_habitacion, 'precio_noche', rh.precio_noche))
        FROM reserva_habitacion rh WHERE rh.id_reserva = r.id_reserva) AS habitaciones,
     (SELECT JSON_ARRAYAGG(JSON_OBJECT('id_salon', rs.id_salon, 'tiempo_entrada', rs.tiempo_entrada, 'tiempo_salida', rs.tiempo_salida, 'precio_hora', rs.precio_hora))
        FROM reserva_salon rs WHERE rs.id_reserva = r.id_reserva) AS salones
     FROM reserva r JOIN cliente c ON c.id_cliente = r.id_cliente WHERE r.id_reserva = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
};

exports.availability = async ({ entrada, salida } = {}) => {
  dateRange(entrada, salida);
  return query(
    `SELECT h.* FROM habitacion h
     WHERE h.estado <> 'En mantenimiento'
       AND NOT EXISTS (
         SELECT 1 FROM reserva_habitacion rh JOIN reserva r ON r.id_reserva = rh.id_reserva
         WHERE rh.id_habitacion = h.id_habitacion
           AND r.estado NOT IN ('Cancelada', 'Terminada')
           AND r.fecha_entrada < ? AND COALESCE(r.fecha_salida, '9999-12-31') > ?
       ) ORDER BY h.id_habitacion`,
    [salida, entrada],
  );
};

exports.salonAvailability = async ({ entrada, salida } = {}) => {
  dateRange(entrada, salida);
  return query(
    `SELECT s.* FROM salon s
     WHERE s.estado <> 'En mantenimiento'
       AND NOT EXISTS (
         SELECT 1 FROM reserva_salon rs JOIN reserva r ON r.id_reserva = rs.id_reserva
         WHERE rs.id_salon = s.id_salon AND r.estado NOT IN ('Cancelada', 'Terminada')
           AND rs.tiempo_entrada < ? AND rs.tiempo_salida > ?
       ) ORDER BY s.id_salon`,
    [salida, entrada],
  );
};

exports.create = async (data, user) => {
  const rooms = Array.isArray(data?.habitaciones) ? data.habitaciones : [];
  const salons = Array.isArray(data?.salones) ? data.salones : [];
  if (
    !data?.id_cliente ||
    !data?.fecha_entrada ||
    !data?.fecha_salida ||
    (rooms.length === 0 && salons.length === 0)
  ) {
    throw Object.assign(
      new Error('Cliente, intervalo y al menos una habitación o salón son obligatorios'),
      { statusCode: 400 },
    );
  }
  dateRange(data.fecha_entrada, data.fecha_salida);
  const roomIds = [...new Set(rooms.map((room) => Number(room.id_habitacion)))].sort(
    (a, b) => a - b,
  );
  if (roomIds.length !== rooms.length || roomIds.some((id) => !Number.isInteger(id) || id <= 0)) {
    throw Object.assign(
      new Error('Las habitaciones de la reserva son inválidas o están duplicadas'),
      { statusCode: 400 },
    );
  }
  const salonIds = [...new Set(salons.map((salon) => Number(salon.id_salon)))].sort(
    (a, b) => a - b,
  );
  if (
    salonIds.length !== salons.length ||
    salonIds.some((id) => !Number.isInteger(id) || id <= 0)
  ) {
    throw Object.assign(new Error('Los salones de la reserva son inválidos o están duplicados'), {
      statusCode: 400,
    });
  }
  for (const salon of salons) {
    dateRange(salon.tiempo_entrada, salon.tiempo_salida);
    if (
      new Date(salon.tiempo_entrada) < new Date(data.fecha_entrada) ||
      new Date(salon.tiempo_salida) > new Date(data.fecha_salida)
    ) {
      throw Object.assign(
        new Error('El horario del salón debe estar dentro del intervalo de la reserva'),
        { statusCode: 400 },
      );
    }
    if (!Number.isFinite(Number(salon.precio_hora)) || Number(salon.precio_hora) < 0) {
      throw Object.assign(new Error('El precio por hora debe ser un importe no negativo'), {
        statusCode: 400,
      });
    }
  }
  return transaction(async (connection) => {
    const [customer] = await connection.execute(
      'SELECT id_cliente FROM cliente WHERE id_cliente = ? FOR UPDATE',
      [data.id_cliente],
    );
    if (!customer.length)
      throw Object.assign(new Error('El cliente no existe'), { statusCode: 404 });
    for (const id of roomIds) {
      const [roomRows] = await connection.execute(
        'SELECT estado FROM habitacion WHERE id_habitacion = ? FOR UPDATE',
        [id],
      );
      if (!roomRows.length || roomRows[0].estado === 'En mantenimiento') {
        throw Object.assign(new Error(`La habitación ${id} no puede reservarse`), {
          statusCode: 409,
        });
      }
      const [conflicts] = await connection.execute(
        `SELECT r.id_reserva FROM reserva_habitacion rh JOIN reserva r ON r.id_reserva = rh.id_reserva
         WHERE rh.id_habitacion = ? AND r.estado NOT IN ('Cancelada', 'Terminada')
           AND r.fecha_entrada < ? AND COALESCE(r.fecha_salida, '9999-12-31') > ? LIMIT 1`,
        [id, data.fecha_salida, data.fecha_entrada],
      );
      if (conflicts.length)
        throw Object.assign(new Error(`La habitación ${id} ya tiene una reserva en ese rango`), {
          statusCode: 409,
        });
    }
    for (const id of salonIds) {
      const [salonRows] = await connection.execute(
        'SELECT estado FROM salon WHERE id_salon = ? FOR UPDATE',
        [id],
      );
      if (!salonRows.length || salonRows[0].estado === 'En mantenimiento') {
        throw Object.assign(new Error(`El salón ${id} no puede reservarse`), { statusCode: 409 });
      }
      const salon = salons.find((item) => Number(item.id_salon) === id);
      const [conflicts] = await connection.execute(
        `SELECT rs.id_res_sa FROM reserva_salon rs JOIN reserva r ON r.id_reserva = rs.id_reserva
         WHERE rs.id_salon = ? AND r.estado NOT IN ('Cancelada', 'Terminada')
           AND rs.tiempo_entrada < ? AND rs.tiempo_salida > ? LIMIT 1`,
        [id, salon.tiempo_salida, salon.tiempo_entrada],
      );
      if (conflicts.length)
        throw Object.assign(new Error(`El salón ${id} ya está reservado en ese horario`), {
          statusCode: 409,
        });
    }
    const nights = Math.max(
      1,
      Math.ceil((new Date(data.fecha_salida) - new Date(data.fecha_entrada)) / 86400000),
    );
    const totalCents =
      rooms.reduce(
        (sum, room) => sum + Math.round(Number(room.precio_noche || 0) * 100) * nights,
        0,
      ) +
      salons.reduce(
        (sum, salon) =>
          sum +
          Math.round(Number(salon.precio_hora) * 100) *
            Math.ceil((new Date(salon.tiempo_salida) - new Date(salon.tiempo_entrada)) / 3600000),
        0,
      );
    if (
      rooms.some(
        (room) => !Number.isFinite(Number(room.precio_noche)) || Number(room.precio_noche) < 0,
      )
    ) {
      throw Object.assign(new Error('El precio por noche debe ser un importe no negativo'), {
        statusCode: 400,
      });
    }
    const [result] = await connection.execute(
      `INSERT INTO reserva (id_cliente,id_empleado,fecha_entrada,fecha_salida,estado,costo_estimado)
       VALUES (?,?,?,?, 'Confirmada', ?)`,
      [
        data.id_cliente,
        user.employeeId,
        data.fecha_entrada,
        data.fecha_salida,
        (totalCents / 100).toFixed(2),
      ],
    );
    for (const room of rooms) {
      await connection.execute(
        'INSERT INTO reserva_habitacion (id_reserva,id_habitacion,precio_noche) VALUES (?,?,?)',
        [result.insertId, Number(room.id_habitacion), Number(room.precio_noche)],
      );
    }
    for (const salon of salons) {
      await connection.execute(
        'INSERT INTO reserva_salon (id_reserva,id_salon,tiempo_entrada,tiempo_salida,precio_hora) VALUES (?,?,?,?,?)',
        [
          result.insertId,
          Number(salon.id_salon),
          salon.tiempo_entrada,
          salon.tiempo_salida,
          Number(salon.precio_hora),
        ],
      );
    }
    const [rows] = await connection.execute('SELECT * FROM reserva WHERE id_reserva = ?', [
      result.insertId,
    ]);
    return rows[0];
  });
};

exports.checkin = async (id, user) =>
  transaction(async (connection) => {
    const [reservations] = await connection.execute(
      'SELECT * FROM reserva WHERE id_reserva = ? FOR UPDATE',
      [id],
    );
    const reservation = reservations[0];
    if (!reservation || reservation.estado !== 'Confirmada')
      throw Object.assign(new Error('Solo se puede registrar entrada a una reserva confirmada'), {
        statusCode: 409,
      });
    const [active] = await connection.execute(
      "SELECT id_estadia FROM estadia WHERE id_reserva = ? AND estado = 'Activa'",
      [id],
    );
    if (active.length)
      throw Object.assign(new Error('La reserva ya tiene una estadía activa'), { statusCode: 409 });
    const [result] = await connection.execute(
      "INSERT INTO estadia (id_reserva,id_empleado_checkin,fecha_checkin,estado) VALUES (?,?,NOW(),'Activa')",
      [id, user.employeeId],
    );
    await connection.execute("UPDATE reserva SET estado = 'En proceso' WHERE id_reserva = ?", [id]);
    await connection.execute(
      `UPDATE habitacion h JOIN reserva_habitacion rh ON rh.id_habitacion = h.id_habitacion
     SET h.estado = 'Ocupada' WHERE rh.id_reserva = ? AND h.estado = 'Disponible'`,
      [id],
    );
    return { id_estadia: result.insertId, id_reserva: Number(id), estado: 'Activa' };
  });

exports.checkout = async (id, user) =>
  transaction(async (connection) => {
    const [stays] = await connection.execute(
      "SELECT * FROM estadia WHERE id_reserva = ? AND estado = 'Activa' FOR UPDATE",
      [id],
    );
    if (!stays.length)
      throw Object.assign(new Error('No hay una estadía activa para esta reserva'), {
        statusCode: 409,
      });
    await connection.execute(
      "UPDATE estadia SET id_empleado_checkout = ?, fecha_checkout = NOW(), estado = 'Finalizada' WHERE id_estadia = ?",
      [user.employeeId, stays[0].id_estadia],
    );
    await connection.execute("UPDATE reserva SET estado = 'Terminada' WHERE id_reserva = ?", [id]);
    await connection.execute(
      `UPDATE habitacion h JOIN reserva_habitacion rh ON rh.id_habitacion = h.id_habitacion
     SET h.estado = 'Disponible' WHERE rh.id_reserva = ? AND h.estado = 'Ocupada'`,
      [id],
    );
    return { id_estadia: stays[0].id_estadia, id_reserva: Number(id), estado: 'Finalizada' };
  });

exports.update = async () => {
  throw Object.assign(
    new Error(
      'Modifica las reservas con check-in, check-out o cancelación para conservar la integridad del historial',
    ),
    { statusCode: 405 },
  );
};
exports.cancel = async (id) =>
  transaction(async (connection) => {
    const [rows] = await connection.execute(
      'SELECT estado FROM reserva WHERE id_reserva = ? FOR UPDATE',
      [id],
    );
    if (!rows.length) return false;
    if (!['Pendiente', 'Confirmada'].includes(rows[0].estado))
      throw Object.assign(new Error('Solo se pueden cancelar reservas pendientes o confirmadas'), {
        statusCode: 409,
      });
    await connection.execute("UPDATE reserva SET estado = 'Cancelada' WHERE id_reserva = ?", [id]);
    return true;
  });
exports.remove = exports.cancel;
