const { createSqlModel } = require('../../compartido/crud/sql-model');

module.exports = createSqlModel({
  table: 'cliente',
  primaryKey: 'id_cliente',
  fields:
    'id_tipo_documento numero_documento nombres_c apellidos_c sexo_c telefono_c email_c direccion_c nacionalidad'.split(
      ' ',
    ),
  searchFields: 'numero_documento nombres_c apellidos_c email_c telefono_c'.split(' '),
});
