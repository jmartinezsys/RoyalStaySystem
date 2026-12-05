const express = require('express');
const { createRouter } = require('../../compartido/crud');
const controller = require('../controllers');
const model = require('../models');
const { transaction } = require('../../../config/database');

const router = express.Router();
router.get('/disponibilidad', async (req, res, next) => {
  try {
    res.json({ success: true, data: await model.availability(req.query) });
  } catch (error) {
    next(error);
  }
});
router.get('/disponibilidad-salones', async (req, res, next) => {
  try {
    res.json({ success: true, data: await model.salonAvailability(req.query) });
  } catch (error) {
    next(error);
  }
});
router.post('/:id/checkin', async (req, res, next) => {
  try {
    res.status(201).json({ success: true, data: await model.checkin(req.params.id, req.user) });
  } catch (error) {
    next(error);
  }
});
router.post('/:id/checkout', async (req, res, next) => {
  try {
    res.json({ success: true, data: await model.checkout(req.params.id, req.user) });
  } catch (error) {
    next(error);
  }
});
router.post('/:id/cancel', async (req, res, next) => {
  try {
    const canceled = await model.cancel(req.params.id);
    if (!canceled)
      return res.status(404).json({ success: false, message: 'Reserva no encontrada' });
    res.json({ success: true, message: 'Reserva cancelada' });
  } catch (error) {
    next(error);
  }
});
router.post('/:id/consumos', async (req, res, next) => {
  try {
    const { id_servicio, id_producto, cantidad } = req.body || {};
    const qty = Number(cantidad);
    if (
      (!id_servicio && !id_producto) ||
      (id_servicio && id_producto) ||
      !Number.isInteger(qty) ||
      qty < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Indica un servicio o producto y una cantidad entera positiva',
      });
    }
    const result = await transaction(async (connection) => {
      const [reservations] = await connection.execute(
        "SELECT id_reserva FROM reserva WHERE id_reserva = ? AND estado = 'En proceso' FOR UPDATE",
        [req.params.id],
      );
      if (!reservations.length)
        throw Object.assign(new Error('La reserva no tiene una estadía activa'), {
          statusCode: 409,
        });
      let itemPrice;
      if (id_producto) {
        const [products] = await connection.execute(
          'SELECT precio_unitario, stock FROM inventario WHERE id_producto = ? FOR UPDATE',
          [id_producto],
        );
        if (!products.length)
          throw Object.assign(new Error('Producto no encontrado'), { statusCode: 404 });
        if (products[0].stock < qty)
          throw Object.assign(new Error('Existencias insuficientes'), { statusCode: 409 });
        itemPrice = products[0].precio_unitario;
      } else {
        const [services] = await connection.execute(
          'SELECT precio FROM servicio WHERE id_servicio = ?',
          [id_servicio],
        );
        if (!services.length)
          throw Object.assign(new Error('Servicio no encontrado'), { statusCode: 404 });
        itemPrice = services[0].precio;
      }
      const [stays] = await connection.execute(
        "SELECT id_estadia FROM estadia WHERE id_reserva = ? AND estado = 'Activa' LIMIT 1",
        [req.params.id],
      );
      const [consume] = await connection.execute(
        'INSERT INTO consumo (id_reserva,id_estadia,id_servicio,id_producto,cantidad) VALUES (?,?,?,?,?)',
        [
          req.params.id,
          stays[0]?.id_estadia || null,
          id_servicio || null,
          id_producto || null,
          qty,
        ],
      );
      if (id_producto) {
        await connection.execute(
          "INSERT INTO movimiento (id_producto,id_empleado,tipo,cantidad) VALUES (?,?,'Salida',?)",
          [id_producto, req.user.employeeId, qty],
        );
      }
      return {
        id_consumo: consume.insertId,
        id_reserva: Number(req.params.id),
        cantidad: qty,
        precio_unitario: Number(itemPrice),
      };
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});
router.use(createRouter(controller));

module.exports = router;
