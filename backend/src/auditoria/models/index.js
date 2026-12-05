const { query } = require('../../../config/database');

exports.findAll = async ({ limit = 50, page = 1 } = {}) => {
  const safeLimit = Math.min(200, Math.max(1, Number.parseInt(limit, 10) || 50));
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const offset = (safePage - 1) * safeLimit;
  const [rows, count] = await Promise.all([
    query(
      `SELECT a.id_evento, a.request_id, a.id_usuario, u.username, a.accion, a.recurso,
              a.recurso_id, a.metodo, a.ruta, a.codigo_http, a.cambios, a.creado_en
       FROM auditoria_evento a LEFT JOIN usuario u ON u.id_usuario = a.id_usuario
       ORDER BY a.id_evento DESC LIMIT ? OFFSET ?`,
      [safeLimit, offset],
    ),
    query('SELECT COUNT(*) AS total FROM auditoria_evento'),
  ]);
  return { rows, total: Number(count[0].total), page: safePage, limit: safeLimit };
};

exports.findById = async (id) => {
  const rows = await query('SELECT * FROM auditoria_evento WHERE id_evento = ? LIMIT 1', [id]);
  return rows[0] || null;
};
exports.create = async () => {
  throw Object.assign(new Error('La auditoría se genera automáticamente'), { statusCode: 405 });
};
exports.update = exports.create;
exports.remove = exports.create;
