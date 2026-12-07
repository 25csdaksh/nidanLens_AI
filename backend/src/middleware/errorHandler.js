export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';
  if (status >= 500) {
    console.error(`[ERROR] ${req.method} ${req.path} -> ${status}`);
  }
  res.status(status).json({
    success: false,
    message,
  });
}
