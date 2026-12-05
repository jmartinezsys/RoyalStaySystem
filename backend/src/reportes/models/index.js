const { query } = require('../../../config/database');

exports.dashboard = async () => {
  const [clientes, habitaciones, reservas, facturas, mantenimiento] = await Promise.all([
    query('SELECT COUNT(*) AS total FROM cliente'),
    query('SELECT estado, COUNT(*) AS total FROM habitacion GROUP BY estado'),
    query('SELECT estado, COUNT(*) AS total FROM reserva GROUP BY estado'),
    query('SELECT COALESCE(SUM(total),0) AS total FROM factura'),
    query("SELECT COUNT(*) AS total FROM mantenimiento WHERE estado <> 'Finalizado'"),
  ]);
  const roomCount = habitaciones.reduce((sum, row) => sum + Number(row.total), 0);
  const occupied = Number(habitaciones.find((row) => row.estado === 'Ocupada')?.total || 0);
  return {
    clientes: Number(clientes[0].total),
    habitaciones: roomCount,
    ocupacion: roomCount ? Math.round((occupied / roomCount) * 100) : 0,
    reservas: reservas.reduce((sum, row) => sum + Number(row.total), 0),
    reservas_activas: reservas
      .filter((row) => ['Confirmada', 'En proceso'].includes(row.estado))
      .reduce((sum, row) => sum + Number(row.total), 0),
    ingresos_facturados: Number(facturas[0].total),
    mantenimientos_pendientes: Number(mantenimiento[0].total),
    habitaciones_por_estado: habitaciones,
    reservas_por_estado: reservas,
  };
};

exports.findAll = async () => [{ reporte: 'dashboard', ...(await exports.dashboard()) }];
exports.findById = async (id) => (id === 'dashboard' ? exports.dashboard() : null);
exports.create = async () => {
  throw Object.assign(new Error('Los reportes son de solo lectura'), { statusCode: 405 });
};
exports.update = exports.create;
exports.remove = exports.create;
