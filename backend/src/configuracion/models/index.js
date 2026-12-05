const { createSqlModel } = require('../../compartido/crud/sql-model');

module.exports = createSqlModel({
  table: 'configuracion_sistema',
  primaryKey: 'clave',
  fields: ['clave', 'valor'],
  searchFields: ['clave', 'valor'],
});
