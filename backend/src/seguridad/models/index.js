const bcrypt = require('bcrypt');
const { query, transaction } = require('../../../config/database');

const SALT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);

exports.findAll = async ({ limit = 50, page = 1 } = {}) => {
  const safeLimit = Math.min(200, Math.max(1, Number.parseInt(limit, 10) || 50));
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const offset = (safePage - 1) * safeLimit;
  const [rows, count] = await Promise.all([
    query(
      `SELECT u.id_usuario, u.username, u.id_empleado, e.nombres_e, e.apellidos_e, c.nombre AS cargo
       FROM usuario u JOIN empleado e ON e.id_empleado = u.id_empleado
       JOIN cargo c ON c.id_cargo = e.id_cargo ORDER BY u.id_usuario LIMIT ? OFFSET ?`,
      [safeLimit, offset],
    ),
    query('SELECT COUNT(*) AS total FROM usuario'),
  ]);
  return { rows, total: Number(count[0].total), page: safePage, limit: safeLimit };
};

exports.findById = async (id) => {
  const rows = await query(
    `SELECT u.id_usuario, u.username, u.id_empleado, e.nombres_e, e.apellidos_e, c.nombre AS cargo
     FROM usuario u JOIN empleado e ON e.id_empleado = u.id_empleado
     JOIN cargo c ON c.id_cargo = e.id_cargo WHERE u.id_usuario = ? LIMIT 1`,
    [id],
  );
  return rows[0] || null;
};

exports.create = async (data) => {
  if (!data?.id_empleado || !data?.username || !data?.password) {
    throw Object.assign(new Error('id_empleado, username y password son obligatorios'), {
      statusCode: 400,
    });
  }
  if (String(data.password).length < 12)
    throw Object.assign(new Error('La contraseña debe tener al menos 12 caracteres'), {
      statusCode: 400,
    });
  const hash = await bcrypt.hash(String(data.password), SALT_ROUNDS);
  const result = await query(
    'INSERT INTO usuario (id_empleado, username, password) VALUES (?, ?, ?)',
    [data.id_empleado, String(data.username).trim(), hash],
  );
  return exports.findById(result.insertId);
};

exports.update = async (id, data) => {
  const entries = [];
  if (data?.username) entries.push(['username', String(data.username).trim()]);
  if (data?.password) {
    if (String(data.password).length < 12)
      throw Object.assign(new Error('La contraseña debe tener al menos 12 caracteres'), {
        statusCode: 400,
      });
    entries.push(['password', await bcrypt.hash(String(data.password), SALT_ROUNDS)]);
  }
  if (!entries.length)
    throw Object.assign(new Error('Solo se permiten cambiar username o password'), {
      statusCode: 400,
    });
  await transaction(async (connection) => {
    const [result] = await connection.execute(
      `UPDATE usuario SET ${entries.map(([key]) => `\`${key}\` = ?`).join(', ')} WHERE id_usuario = ?`,
      [...entries.map(([, value]) => value), id],
    );
    if (!result.affectedRows) return;
  });
  return exports.findById(id);
};

exports.remove = async (id) => {
  const result = await query('DELETE FROM usuario WHERE id_usuario = ?', [id]);
  return result.affectedRows > 0;
};
