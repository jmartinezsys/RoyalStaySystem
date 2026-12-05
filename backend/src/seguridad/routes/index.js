const express = require('express');
const router = express.Router();
const controller = require('../controllers');
const { query, transaction } = require('../../../config/database');

router.get('/roles', async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: await query('SELECT id_rol,nombre,descripcion FROM rol ORDER BY nombre'),
    });
  } catch (error) {
    next(error);
  }
});
router.get('/roles/:id/permisos', async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT p.id_permiso,p.recurso,p.accion,(rp.id_rol IS NOT NULL) AS asignado
       FROM permiso p LEFT JOIN rol_permiso rp ON rp.id_permiso = p.id_permiso AND rp.id_rol = ?
       ORDER BY p.recurso,p.accion`,
      [req.params.id],
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});
router.put('/roles/:id/permisos', async (req, res, next) => {
  try {
    const ids = [
      ...new Set((Array.isArray(req.body?.permisos) ? req.body.permisos : []).map(Number)),
    ];
    if (ids.some((id) => !Number.isInteger(id) || id <= 0))
      return res.status(400).json({ success: false, message: 'La lista de permisos no es válida' });
    await transaction(async (connection) => {
      const [role] = await connection.execute(
        'SELECT id_rol FROM rol WHERE id_rol = ? FOR UPDATE',
        [req.params.id],
      );
      if (!role.length) throw Object.assign(new Error('Rol no encontrado'), { statusCode: 404 });
      if (ids.length) {
        const [permissions] = await connection.query(
          'SELECT id_permiso FROM permiso WHERE id_permiso IN (?)',
          [ids],
        );
        if (permissions.length !== ids.length)
          throw Object.assign(new Error('Uno o más permisos no existen'), { statusCode: 400 });
      }
      await connection.execute('DELETE FROM rol_permiso WHERE id_rol = ?', [req.params.id]);
      for (const permissionId of ids)
        await connection.execute('INSERT INTO rol_permiso (id_rol,id_permiso) VALUES (?,?)', [
          req.params.id,
          permissionId,
        ]);
    });
    res.json({ success: true, message: 'Permisos del rol actualizados' });
  } catch (error) {
    next(error);
  }
});
router.get('/cargos-roles', async (req, res, next) => {
  try {
    const [cargos, roles] = await Promise.all([
      query('SELECT id_cargo,nombre FROM cargo ORDER BY nombre'),
      query(
        'SELECT cr.id_cargo,r.id_rol,r.nombre FROM cargo_rol cr JOIN rol r ON r.id_rol = cr.id_rol',
      ),
    ]);
    res.json({
      success: true,
      data: cargos.map((cargo) => ({
        ...cargo,
        roles: roles.filter((role) => role.id_cargo === cargo.id_cargo),
      })),
    });
  } catch (error) {
    next(error);
  }
});
router.put('/cargos/:id/roles', async (req, res, next) => {
  try {
    const ids = [...new Set((Array.isArray(req.body?.roles) ? req.body.roles : []).map(Number))];
    if (ids.some((id) => !Number.isInteger(id) || id <= 0))
      return res.status(400).json({ success: false, message: 'La lista de roles no es válida' });
    await transaction(async (connection) => {
      const [cargo] = await connection.execute(
        'SELECT id_cargo FROM cargo WHERE id_cargo = ? FOR UPDATE',
        [req.params.id],
      );
      if (!cargo.length) throw Object.assign(new Error('Cargo no encontrado'), { statusCode: 404 });
      if (ids.length) {
        const [roles] = await connection.query('SELECT id_rol FROM rol WHERE id_rol IN (?)', [ids]);
        if (roles.length !== ids.length)
          throw Object.assign(new Error('Uno o más roles no existen'), { statusCode: 400 });
      }
      await connection.execute('DELETE FROM cargo_rol WHERE id_cargo = ?', [req.params.id]);
      for (const roleId of ids)
        await connection.execute('INSERT INTO cargo_rol (id_cargo,id_rol) VALUES (?,?)', [
          req.params.id,
          roleId,
        ]);
    });
    res.json({
      success: true,
      message:
        'Roles del cargo actualizados; los usuarios deben iniciar sesión otra vez para renovar sus permisos',
    });
  } catch (error) {
    next(error);
  }
});

// Rutas para seguridad
router.get('/', controller.index);
router.get('/:id', controller.show);
router.post('/', controller.store);
router.put('/:id', controller.update);
router.delete('/:id', controller.destroy);

module.exports = router;
