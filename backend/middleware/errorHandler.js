class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode || 500;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function notFound(req, res, next) {
  const error = new AppError(`Ruta no encontrada: ${req.originalUrl}`, 404);
  next(error);
}

function errorHandler(err, req, res, next) {
  const sqlClientErrors = new Set([
    'ER_DUP_ENTRY',
    'ER_NO_REFERENCED_ROW_2',
    'ER_ROW_IS_REFERENCED_2',
    'ER_BAD_NULL_ERROR',
    'ER_CHECK_CONSTRAINT_VIOLATED',
    'ER_TRUNCATED_WRONG_VALUE',
    'ER_DATA_TOO_LONG',
    'ER_WARN_DATA_OUT_OF_RANGE',
  ]);
  const statusCode =
    err.statusCode ||
    (err.code === 'ER_DUP_ENTRY' || err.code === 'ER_ROW_IS_REFERENCED_2'
      ? 409
      : sqlClientErrors.has(err.code)
        ? 400
        : 500);
  const safeSqlMessage =
    err.code === 'ER_DUP_ENTRY'
      ? 'Ya existe un registro con esos datos'
      : err.code === 'ER_ROW_IS_REFERENCED_2'
        ? 'El registro tiene datos relacionados y no se puede eliminar'
        : sqlClientErrors.has(err.code)
          ? 'Los datos no cumplen las reglas de la base de datos'
          : null;
  const message =
    statusCode >= 500 && process.env.NODE_ENV !== 'development'
      ? 'Error interno del servidor'
      : safeSqlMessage || err.message || 'Error interno del servidor';

  console.error(`[ERROR] ${req.method} ${req.originalUrl} - ${statusCode}: ${message}`);

  res.status(statusCode).json({
    status: err.status || 'error',
    message: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

module.exports = { AppError, notFound, errorHandler };
