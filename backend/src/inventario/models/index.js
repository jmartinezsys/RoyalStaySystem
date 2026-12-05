const { createSqlModel } = require('../../compartido/crud/sql-model');
const base = createSqlModel({
  table: 'inventario',
  primaryKey: 'id_producto',
  fields: ['id_categoria', 'nombre', 'stock', 'precio_unitario'],
  searchFields: ['nombre'],
});

module.exports = {
  ...base,
  async create(data) {
    const price = Number(data?.precio_unitario);
    if (!Number.isFinite(price) || price < 0)
      throw Object.assign(new Error('El precio unitario debe ser no negativo'), {
        statusCode: 400,
      });
    return base.create({ ...data, stock: 0 });
  },
  async update(id, data) {
    const safe = { ...(data || {}) };
    delete safe.stock;
    if (
      safe.precio_unitario !== undefined &&
      (!Number.isFinite(Number(safe.precio_unitario)) || Number(safe.precio_unitario) < 0)
    ) {
      throw Object.assign(new Error('El precio unitario debe ser no negativo'), {
        statusCode: 400,
      });
    }
    return base.update(id, safe);
  },
};
