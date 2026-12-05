const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ success: false, message: 'Token de acceso requerido' });
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    return res.status(503).json({
      success: false,
      message: 'La autenticación no está configurada; define JWT_SECRET (mínimo 32 caracteres)',
    });
  }
  try {
    req.user = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token inválido o expirado' });
  }
}

function authorizePermission(resource, action) {
  return (req, res, next) => {
    const permissions = req.user?.permissions || [];
    if (permissions.includes(`${resource}:${action}`)) return next();
    return res
      .status(403)
      .json({ success: false, message: 'No tienes permiso para esta operación' });
  };
}

function actionForMethod(method) {
  if (method === 'GET' || method === 'HEAD') return 'read';
  if (method === 'POST') return 'create';
  if (method === 'PUT' || method === 'PATCH') return 'update';
  if (method === 'DELETE') return 'delete';
  return 'read';
}

function protect(resource) {
  return [
    authenticateToken,
    (req, res, next) => authorizePermission(resource, actionForMethod(req.method))(req, res, next),
  ];
}

module.exports = { authenticateToken, authorizePermission, protect, actionForMethod };
