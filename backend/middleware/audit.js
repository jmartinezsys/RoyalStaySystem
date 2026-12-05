const { randomUUID } = require('crypto');
const { pool } = require('../config/database');

const configuredMax = Number.parseInt(process.env.AUDIT_QUEUE_MAX || '500', 10);
const MAX_PENDING = Number.isFinite(configuredMax)
  ? Math.min(10000, Math.max(50, configuredMax))
  : 500;
const BATCH_SIZE = 25;
const pending = [];
let scheduled = false;
let dropped = 0;

function safeChanges(body) {
  if (!body || typeof body !== 'object') return null;
  const copy = { ...body };
  for (const key of Object.keys(copy)) {
    if (/password|token|secret|authorization|credential/i.test(key)) delete copy[key];
  }
  const serialized = JSON.stringify({ fields: Object.keys(copy), values: copy });
  return serialized.length > 8000
    ? JSON.stringify({ fields: Object.keys(copy), truncated: true })
    : serialized;
}

async function flushAudit() {
  scheduled = false;
  while (pending.length) {
    const batch = pending.splice(0, BATCH_SIZE);
    const placeholders = batch.map(() => '(?,?,?,?,?,?,?,?,?)').join(',');
    const values = batch.flatMap((event) => [
      event.requestId,
      event.userId,
      event.action,
      event.resource,
      event.resourceId,
      event.method,
      event.route,
      event.status,
      event.changes,
    ]);
    try {
      await pool.execute(
        `INSERT INTO auditoria_evento (request_id,id_usuario,accion,recurso,recurso_id,metodo,ruta,codigo_http,cambios) VALUES ${placeholders}`,
        values,
      );
    } catch (error) {
      dropped += batch.length;
      if (dropped === batch.length)
        console.error(
          'Auditoría: no se pudo persistir el lote inicial; eventos en memoria descartados.',
        );
    }
  }
}

function scheduleFlush() {
  if (scheduled) return;
  scheduled = true;
  setImmediate(flushAudit);
}

function auditRequest(req, res, next) {
  if (process.env.NODE_ENV === 'test') return next();
  if (!req.originalUrl.startsWith('/api/')) return next();
  const requestId = randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  res.once('finish', () => {
    const parts = req.path.split('/').filter(Boolean);
    if (parts[0] !== 'api' || !parts[1] || parts[1] === 'health') return;
    if (pending.length >= MAX_PENDING) {
      dropped += 1;
      return;
    }
    const method = req.method;
    const action =
      req.auditAction ||
      (method === 'GET'
        ? 'read'
        : method === 'POST'
          ? 'create'
          : method === 'DELETE'
            ? 'delete'
            : 'update');
    pending.push({
      requestId,
      userId: req.user?.sub || null,
      action,
      resource: parts[1],
      resourceId: /^\d+$/.test(parts[2] || '') ? parts[2] : null,
      method,
      route: req.path.slice(0, 255),
      status: res.statusCode,
      changes: safeChanges(req.body),
    });
    scheduleFlush();
  });
  next();
}

function auditStatus(req, res) {
  res.json({ success: true, data: { pending: pending.length, dropped } });
}

module.exports = { auditRequest, flushAudit, auditStatus };
