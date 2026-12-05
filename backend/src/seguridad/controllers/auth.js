const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { query } = require('../../../config/database');

const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function rateKey(req, username) {
  return `${req.ip}:${String(username || '')
    .toLowerCase()
    .slice(0, 80)}`;
}

async function login(req, res, next) {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  if (!username || !password || username.length > 80 || password.length > 200) {
    return res
      .status(400)
      .json({ success: false, message: 'Usuario y contraseña son obligatorios' });
  }
  const key = rateKey(req, username);
  const state = attempts.get(key);
  if (state && state.expires > Date.now() && state.count >= MAX_ATTEMPTS) {
    return res
      .status(429)
      .json({ success: false, message: 'Demasiados intentos; espera 15 minutos' });
  }
  try {
    const users = await query(
      `SELECT u.id_usuario, u.username, u.password, e.id_empleado, e.nombres_e, e.apellidos_e
       FROM usuario u JOIN empleado e ON e.id_empleado = u.id_empleado
       WHERE u.username = ? LIMIT 1`,
      [username],
    );
    const user = users[0];
    const validHash = user?.password && /^\$2[aby]\$/.test(user.password);
    const valid = validHash && (await bcrypt.compare(password, user.password));
    if (!valid) {
      if (attempts.size > 5000) {
        const now = Date.now();
        for (const [attemptKey, attemptState] of attempts)
          if (attemptState.expires <= now) attempts.delete(attemptKey);
        while (attempts.size >= 10000) attempts.delete(attempts.keys().next().value);
      }
      const current =
        state && state.expires > Date.now() ? state : { count: 0, expires: Date.now() + WINDOW_MS };
      current.count += 1;
      attempts.set(key, current);
      req.auditAction = 'login_failed';
      return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }
    attempts.delete(key);
    const permissions = await query(
      `SELECT DISTINCT p.recurso, p.accion
       FROM cargo_rol cr
       JOIN empleado e ON e.id_cargo = cr.id_cargo
       JOIN rol_permiso rp ON rp.id_rol = cr.id_rol
       JOIN permiso p ON p.id_permiso = rp.id_permiso
       WHERE e.id_empleado = ?`,
      [user.id_empleado],
    );
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32)
      return res
        .status(503)
        .json({ success: false, message: 'JWT_SECRET debe tener al menos 32 caracteres' });
    const claims = {
      sub: String(user.id_usuario),
      username: user.username,
      employeeId: user.id_empleado,
      name: `${user.nombres_e} ${user.apellidos_e}`,
      permissions: permissions.map((permission) => `${permission.recurso}:${permission.accion}`),
    };
    const token = jwt.sign(claims, secret, {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });
    req.user = claims;
    req.auditAction = 'login';
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id_usuario,
          username: user.username,
          name: claims.name,
          permissions: claims.permissions,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

function me(req, res) {
  res.json({
    success: true,
    data: {
      id: req.user.sub,
      username: req.user.username,
      name: req.user.name,
      permissions: req.user.permissions,
    },
  });
}

module.exports = { login, me };
