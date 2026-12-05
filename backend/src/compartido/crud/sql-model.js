const { query, transaction } = require('../../../config/database');

function createSqlModel({ table, primaryKey, fields, searchFields = [] }) {
  const allowed = new Set(fields);

  function filters({ q } = {}) {
    const term = typeof q === 'string' ? q.trim().slice(0, 100) : '';
    if (!term || searchFields.length === 0) return { sql: '', params: [] };
    return {
      sql: ` WHERE (${searchFields.map((field) => `CAST(\`${field}\` AS CHAR) LIKE ?`).join(' OR ')})`,
      params: searchFields.map(() => `%${term}%`),
    };
  }

  return {
    async findAll(options = {}) {
      const limit = Math.min(200, Math.max(1, Number.parseInt(options.limit, 10) || 50));
      const page = Math.max(1, Number.parseInt(options.page, 10) || 1);
      const offset = (page - 1) * limit;
      const where = filters(options);
      const sort = allowed.has(options.sort) ? options.sort : primaryKey;
      const direction = String(options.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
      const rows = await query(
        `SELECT * FROM \`${table}\`${where.sql} ORDER BY \`${sort}\` ${direction} LIMIT ? OFFSET ?`,
        [...where.params, limit, offset],
      );
      const count = await query(
        `SELECT COUNT(*) AS total FROM \`${table}\`${where.sql}`,
        where.params,
      );
      return { rows, total: Number(count[0].total), page, limit };
    },
    async findById(id) {
      const rows = await query(`SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ? LIMIT 1`, [
        id,
      ]);
      return rows[0] || null;
    },
    async create(data) {
      const entries = Object.entries(data || {}).filter(([key]) => allowed.has(key));
      if (!entries.length)
        throw Object.assign(new Error('No hay campos válidos para crear el registro'), {
          statusCode: 400,
        });
      const columns = entries.map(([key]) => `\`${key}\``).join(', ');
      const placeholders = entries.map(() => '?').join(', ');
      return transaction(async (connection) => {
        const [result] = await connection.execute(
          `INSERT INTO \`${table}\` (${columns}) VALUES (${placeholders})`,
          entries.map(([, value]) => value),
        );
        const id = result.insertId || data[primaryKey];
        const [rows] = await connection.execute(
          `SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`,
          [id],
        );
        return rows[0] || null;
      });
    },
    async update(id, data) {
      const entries = Object.entries(data || {}).filter(
        ([key]) => allowed.has(key) && key !== primaryKey,
      );
      if (!entries.length)
        throw Object.assign(new Error('No hay campos válidos para actualizar'), {
          statusCode: 400,
        });
      return transaction(async (connection) => {
        const [current] = await connection.execute(
          `SELECT 1 FROM \`${table}\` WHERE \`${primaryKey}\` = ? LIMIT 1`,
          [id],
        );
        if (!current.length) return null;
        await connection.execute(
          `UPDATE \`${table}\` SET ${entries.map(([key]) => `\`${key}\` = ?`).join(', ')} WHERE \`${primaryKey}\` = ?`,
          [...entries.map(([, value]) => value), id],
        );
        const [rows] = await connection.execute(
          `SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`,
          [id],
        );
        return rows[0] || null;
      });
    },
    async remove(id) {
      const rows = await query(`DELETE FROM \`${table}\` WHERE \`${primaryKey}\` = ?`, [id]);
      return rows.affectedRows > 0;
    },
  };
}

module.exports = { createSqlModel };
