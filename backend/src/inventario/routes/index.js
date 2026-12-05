const { createRouter } = require('../../compartido/crud');
const controller = require('../controllers');
const { query, transaction } = require('../../../config/database');

const router = require('express').Router();
router.post('/movimientos', async (req, res, next) => {
  try {
    const productId = Number(req.body?.id_producto);
    const quantity = Number(req.body?.cantidad);
    const type = req.body?.tipo;
    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !['Entrada', 'Salida'].includes(type)
    ) {
      return res
        .status(400)
        .json({ success: false, message: 'Producto, tipo y cantidad positiva son obligatorios' });
    }
    const result = await transaction(async (connection) => {
      const [items] = await connection.execute(
        'SELECT stock FROM inventario WHERE id_producto = ? FOR UPDATE',
        [productId],
      );
      if (!items.length)
        throw Object.assign(new Error('Producto no encontrado'), { statusCode: 404 });
      if (type === 'Salida' && items[0].stock < quantity)
        throw Object.assign(new Error('Existencias insuficientes'), { statusCode: 409 });
      const [insert] = await connection.execute(
        'INSERT INTO movimiento (id_producto,id_empleado,tipo,cantidad) VALUES (?,?,?,?)',
        [productId, req.user.employeeId, type, quantity],
      );
      const [updated] = await connection.execute(
        'SELECT stock FROM inventario WHERE id_producto = ?',
        [productId],
      );
      return {
        id_movimiento: insert.insertId,
        id_producto: productId,
        tipo: type,
        cantidad: quantity,
        stock: updated[0].stock,
      };
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});
router.get('/movimientos', async (req, res, next) => {
  try {
    const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const [data, total] = await Promise.all([
      query('SELECT * FROM movimiento ORDER BY id_movimiento DESC LIMIT ? OFFSET ?', [
        limit,
        (page - 1) * limit,
      ]),
      query('SELECT COUNT(*) AS total FROM movimiento'),
    ]);
    res.json({ success: true, data, meta: { total: Number(total[0].total), page, limit } });
  } catch (error) {
    next(error);
  }
});
router.use(createRouter(controller));

module.exports = router;
