const { createSqlModel } = require('../../compartido/crud/sql-model');
const base = createSqlModel({
  table: 'mantenimiento',
  primaryKey: 'id_mantenimiento',
  fields: [
    'id_habitacion',
    'id_salon',
    'id_tipo',
    'id_empleado',
    'descripcion',
    'fecha_reporte',
    'fecha_solucion',
    'estado',
  ],
  searchFields: ['descripcion', 'estado'],
});

function validate(data) {
  const room =
    data?.id_habitacion !== undefined && data.id_habitacion !== null && data.id_habitacion !== '';
  const salon = data?.id_salon !== undefined && data.id_salon !== null && data.id_salon !== '';
  if (room === salon)
    throw Object.assign(
      new Error('Selecciona exactamente una habitación o un salón para la incidencia'),
      { statusCode: 400 },
    );
}

module.exports = {
  ...base,
  async create(data) {
    validate(data);
    return base.create(data);
  },
  async update(id, data) {
    if (data?.id_habitacion !== undefined || data?.id_salon !== undefined) validate(data);
    return base.update(id, data);
  },
};
