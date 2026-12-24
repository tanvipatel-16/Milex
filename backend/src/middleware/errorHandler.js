const multer = require('multer');
const { config } = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: `Image file is too large. Maximum allowed size is ${Math.round(config.maxUploadBytes / (1024 * 1024))} MB.`,
      });
    }
    return res.status(400).json({ error: `File upload error: ${err.message}` });
  }

  if (err.message && err.message.startsWith('CORS blocked')) {
    return res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
  }

  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError && !config.isTest) {
    console.error('[error]', err.message, config.isProduction ? '' : err.stack);
  }

  return res.status(statusCode).json({
    error: isServerError ? 'An unexpected server error occurred.' : err.message,
  });
}

module.exports = { notFoundHandler, errorHandler };
