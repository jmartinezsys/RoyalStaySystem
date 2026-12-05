const { Router } = require('express');
const router = Router();
const { protect } = require('../middleware/auth');
const authRoutes = require('../src/seguridad/routes/auth');
const { auditStatus } = require('../middleware/audit');
const catalogosRoutes = require('./catalogos');
const reportModel = require('../src/reportes/models');
const { authenticateToken } = require('../middleware/auth');

router.use('/auth', authRoutes);
router.get('/health', (req, res) => res.json({ success: true, data: { estado: 'en linea' } }));
router.get('/dashboard', authenticateToken, async (req, res, next) => {
  try {
    const data = await reportModel.dashboard();
    if (!(req.user.permissions || []).includes('facturacion:read')) delete data.ingresos_facturados;
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});
router.get('/audit-status', protect('auditoria'), auditStatus);
router.use('/catalogos', catalogosRoutes);

const clientesRoutes = require('../src/clientes/routes');
const personalRoutes = require('../src/personal/routes');
const seguridadRoutes = require('../src/seguridad/routes');
const habitacionesRoutes = require('../src/habitaciones/routes');
const salonesRoutes = require('../src/salones/routes');
const reservasRoutes = require('../src/reservas/routes');
const serviciosRoutes = require('../src/servicios/routes');
const inventarioRoutes = require('../src/inventario/routes');
const mantenimientoRoutes = require('../src/mantenimiento/routes');
const facturacionRoutes = require('../src/facturacion/routes');
const reportesRoutes = require('../src/reportes/routes');
const auditoriaRoutes = require('../src/auditoria/routes');
const configuracionRoutes = require('../src/configuracion/routes');
const compartidoRoutes = require('../src/compartido/routes');

router.use('/clientes', protect('clientes'), clientesRoutes);
router.use('/personal', protect('personal'), personalRoutes);
router.use('/seguridad', protect('seguridad'), seguridadRoutes);
router.use('/habitaciones', protect('habitaciones'), habitacionesRoutes);
router.use('/salones', protect('salones'), salonesRoutes);
router.use('/reservas', protect('reservas'), reservasRoutes);
router.use('/servicios', protect('servicios'), serviciosRoutes);
router.use('/inventario', protect('inventario'), inventarioRoutes);
router.use('/mantenimiento', protect('mantenimiento'), mantenimientoRoutes);
router.use('/facturacion', protect('facturacion'), facturacionRoutes);
router.use('/reportes', protect('reportes'), reportesRoutes);
router.use('/auditoria', protect('auditoria'), auditoriaRoutes);
router.use('/configuracion', protect('configuracion'), configuracionRoutes);
router.use('/compartido', protect('compartido'), compartidoRoutes);

module.exports = router;
