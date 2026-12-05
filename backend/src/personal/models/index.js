const { createSqlModel } = require('../../compartido/crud/sql-model');

module.exports = createSqlModel({
  table: 'empleado',
  primaryKey: 'id_empleado',
  fields:
    'nombres_e apellidos_e sexo_e telefono_e email_e id_cargo salario fecha_contratacion'.split(
      ' ',
    ),
  searchFields: 'nombres_e apellidos_e email_e telefono_e'.split(' '),
});
