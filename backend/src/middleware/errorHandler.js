export class HttpError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || (err.code === 11000 ? 409 : 500);
  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[Error]', err);
  }
  const message =
    err.code === 11000
      ? 'Duplicate resource conflict.'
      : err.message || 'Internal server error';
  res.status(status).json({
    error: message,
    ...(err.details ? { details: err.details } : {}),
  });
}
