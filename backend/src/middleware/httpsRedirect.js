const { config } = require('../config/env');

/**
 * Enforce HTTPS in production behind a reverse proxy (such as Render).
 * Returns 308 redirect for GET/HEAD or 403 for state-changing HTTP calls.
 */
function httpsRedirect(req, res, next) {
  if (!config.enforceHttps || config.isTest) {
    return next();
  }

  // Always allow internal health checks over plain HTTP if requested by platform probes
  if (req.path === '/api/health') {
    return next();
  }

  const forwardedProto = req.headers['x-forwarded-proto'];
  const isSecure = req.secure || forwardedProto === 'https';

  if (isSecure) {
    return next();
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    const host = req.headers.host;
    return res.redirect(308, `https://${host}${req.originalUrl}`);
  }

  return res.status(403).json({
    error: 'HTTPS is required for this endpoint.',
  });
}

module.exports = { httpsRedirect };
