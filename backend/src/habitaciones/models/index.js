const { createSqlModel } = require('../../compartido/crud/sql-model');
const base = createSqlModel({
  table: 'habitacion',
  primaryKey: 'id_habitacion',
  fields: ['id_habitacion', 'tipo', 'capacidad', 'estado', 'descripcion'],
  searchFields: ['tipo', 'estado', 'descripcion'],
});

module.exports = {
  ...base,
  async create(data) {
    if (!['Disponible', 'En mantenimiento'].includes(data?.estado || 'Disponible')) {
      throw Object.assign(
        new Error('El estado de ocupación se controla mediante reservas y estadías'),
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
