const { Router } = require('express');
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = Router();
router.use(authenticateToken);
router.get('/', async (req, res, next) => {
  try {
    const [documentos, cargos, categoriasServicio, categoriasProducto, tiposMantenimiento] =
      await Promise.all([
        query('SELECT id_tipo_documento, abreviatura, nombre FROM tipo_documento ORDER BY nombre'),
        query('SELECT id_cargo, nombre FROM cargo ORDER BY nombre'),
        query('SELECT id_categoria, nombre FROM categoria_servicio ORDER BY nombre'),
        query('SELECT id_categoria, nombre FROM categoria_producto ORDER BY nombre'),
        query('SELECT id_tipo, nombre, prioridad FROM tipo_mantenimiento ORDER BY nombre'),
      ]);
    res.json({
      success: true,
      data: { documentos, cargos, categoriasServicio, categoriasProducto, tiposMantenimiento },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
