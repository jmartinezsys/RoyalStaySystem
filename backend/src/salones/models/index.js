const { createSqlModel } = require('../../compartido/crud/sql-model');
const base = createSqlModel({
  table: 'salon',
  primaryKey: 'id_salon',
  fields: ['id_salon', 'capacidad', 'estado', 'descripcion'],
  searchFields: ['estado', 'descripcion'],
});

module.exports = {
  ...base,
  async create(data) {
    if (!['Disponible', 'En mantenimiento'].includes(data?.estado || 'Disponible')) {
      throw Object.assign(
        new Error('El estado de ocupación se controla mediante reservas de salón'),
        { statusCode: 400 },
      );
    }
    return base.create({ ...data, estado: data.estado || 'Disponible' });
  },
  async update(id, data) {
    const safe = { ...(data || {}) };
    delete safe.estado;
    return base.update(id, safe);
  },
};
