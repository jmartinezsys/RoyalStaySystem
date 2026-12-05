const { query, transaction } = require('../../../config/database');

exports.findAll = async ({ limit = 50, page = 1, q = '' } = {}) => {
  const safeLimit = Math.min(200, Math.max(1, Number.parseInt(limit, 10) || 50));
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const term = String(q).trim().slice(0, 100);
  const filter = term
    ? 'WHERE CAST(f.id_factura AS CHAR) LIKE ? OR CAST(f.id_reserva AS CHAR) LIKE ?'
    : '';
  const params = term ? [`%${term}%`, `%${term}%`] : [];
  const [rows, count] = await Promise.all([
    query(
      `SELECT f.*, r.estado AS estado_reserva FROM factura f JOIN reserva r ON r.id_reserva = f.id_reserva
           ${filter} ORDER BY f.id_factura DESC LIMIT ? OFFSET ?`,
      [...params, safeLimit, (safePage - 1) * safeLimit],
    ),
    query(`SELECT COUNT(*) AS total FROM factura f ${filter}`, params),
  ]);
  return { rows, total: Number(count[0].total), page: safePage, limit: safeLimit };
};

exports.findById = async (id) => {
  const rows = await query(
    `SELECT f.*, (SELECT JSON_ARRAYAGG(JSON_OBJECT('concepto',d.concepto,'cantidad',d.cantidad,'precio_unitario',d.precio_unitario,'subtotal',d.subtotal))
      FROM detalle_factura d WHERE d.id_factura = f.id_factura) AS detalles
     FROM factura f WHERE f.id_factura = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
};

exports.create = async (data, user) => {
  if (!data?.id_reserva || !data?.metodo_pago) {
    throw Object.assign(new Error('id_reserva y método de pago son obligatorios'), {
      statusCode: 400,
    });
  }
  const methods = ['Efectivo', 'Tarjeta crédito', 'Tarjeta débito', 'Transferencia'];
  if (!methods.includes(data.metodo_pago))
    throw Object.assign(new Error('Método de pago inválido'), { statusCode: 400 });
  const invoiceId = await transaction(async (connection) => {
    const [reservations] = await connection.execute(
      'SELECT id_reserva, estado FROM reserva WHERE id_reserva = ? FOR UPDATE',
      [data.id_reserva],
    );
    if (!reservations.length)
      throw Object.assign(new Error('La reserva no existe'), { statusCode: 404 });
    if (reservations[0].estado !== 'Terminada')
      throw Object.assign(
        new Error('La reserva debe tener el check-out completado antes de facturar'),
        { statusCode: 409 },
      );
    const [previous] = await connection.execute(
      'SELECT id_factura FROM factura WHERE id_reserva = ? LIMIT 1',
      [data.id_reserva],
    );
    if (previous.length)
      throw Object.assign(new Error('La reserva ya tiene una factura'), { statusCode: 409 });

    const [rooms] = await connection.execute(
      `SELECT rh.id_res_ha, rh.precio_noche, GREATEST(DATEDIFF(r.fecha_salida, r.fecha_entrada), 1) AS noches
       FROM reserva_habitacion rh JOIN reserva r ON r.id_reserva = rh.id_reserva WHERE rh.id_reserva = ?`,
      [data.id_reserva],
    );
    const [salons] = await connection.execute(
      'SELECT id_res_sa, precio_hora, GREATEST(tiempo_uso, 1) AS horas FROM reserva_salon WHERE id_reserva = ?',
      [data.id_reserva],
    );
    const [consumptions] = await connection.execute(
      `SELECT c.id_consumo, c.cantidad, COALESCE(s.nombre, i.nombre) AS concepto,
              COALESCE(s.precio, i.precio_unitario) AS precio,
              c.id_servicio, c.id_producto
       FROM consumo c LEFT JOIN servicio s ON s.id_servicio = c.id_servicio
       LEFT JOIN inventario i ON i.id_producto = c.id_producto WHERE c.id_reserva = ?`,
      [data.id_reserva],
    );
    const lines = [
      ...rooms.map((room) => ({
        id_res_ha: room.id_res_ha,
        concepto: 'Alojamiento',
        cantidad: Number(room.noches),
        price: Number(room.precio_noche),
      })),
      ...salons.map((salon) => ({
        id_res_sa: salon.id_res_sa,
        concepto: 'Alquiler de salón',
        cantidad: Number(salon.horas),
        price: Number(salon.precio_hora),
      })),
      ...consumptions.map((item) => ({
        id_consumo: item.id_consumo,
        concepto: item.concepto,
        cantidad: Number(item.cantidad),
        price: Number(item.precio),
      })),
    ];
    if (
      !lines.length ||
      lines.some((line) => !Number.isFinite(line.price) || line.price < 0 || line.cantidad <= 0)
    ) {
      throw Object.assign(new Error('La reserva no tiene conceptos facturables válidos'), {
        statusCode: 409,
      });
    }
    const subtotalCents = lines.reduce(
      (sum, line) => sum + Math.round(line.price * 100) * line.cantidad,
      0,
    );
    const subtotal = subtotalCents / 100;
    const [settings] = await connection.execute(
      "SELECT valor FROM configuracion_sistema WHERE clave = 'impuesto_porcentaje'",
    );
    const rate = Number(settings[0]?.valor ?? 0);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100)
      throw Object.assign(new Error('La tasa de impuesto configurada no es válida'), {
        statusCode: 500,
      });
    const taxes = Math.round((subtotalCents * rate) / 100) / 100;
    const [invoice] = await connection.execute(
      'INSERT INTO factura (id_reserva,id_empleado,subtotal,impuestos,metodo_pago) VALUES (?,?,?,?,?)',
      [data.id_reserva, user.employeeId, subtotal.toFixed(2), taxes.toFixed(2), data.metodo_pago],
    );
    for (const line of lines) {
      await connection.execute(
        `INSERT INTO detalle_factura (id_factura,id_consumo,id_res_ha,id_res_sa,concepto,cantidad,precio_unitario)
         VALUES (?,?,?,?,?,?,?)`,
        [
          invoice.insertId,
          line.id_consumo || null,
          line.id_res_ha || null,
          line.id_res_sa || null,
          line.concepto,
          line.cantidad,
          line.price.toFixed(2),
        ],
      );
    }
    return invoice.insertId;
  });
  return exports.findById(invoiceId);
};

exports.update = async () => {
  throw Object.assign(new Error('Las facturas emitidas no se pueden editar'), { statusCode: 405 });
};
exports.remove = exports.update;
