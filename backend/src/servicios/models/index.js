const { createSqlModel } = require('../../compartido/crud/sql-model');
const base = createSqlModel({
  table: 'servicio',
  primaryKey: 'id_servicio',
  fields: ['id_categoria', 'nombre', 'precio', 'descripcion'],
  searchFields: ['nombre', 'descripcion'],
});

function validate(data) {
  if (!Number.isFinite(Number(data?.precio)) || Number(data.precio) < 0) {
    throw Object.assign(new Error('El precio del servicio debe ser no negativo'), {
      statusCode: 400,
    });
  }
}

module.exports = {
  ...base,
  async create(data) {
    validate(data);
    return base.create(data);
  },
  async update(id, data) {
    if (data?.precio !== undefined) validate(data);
    return base.update(id, data);
  },
};
