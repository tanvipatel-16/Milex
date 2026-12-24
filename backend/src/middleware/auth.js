const jwt = require('jsonwebtoken');
const { config } = require('../config/env');

const AUTH_COOKIE_NAME = 'milex_auth';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path: '/',
    maxAge: 2 * 60 * 60 * 1000, // 2 hours
  };
}

function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path: '/',
  };
}

function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: String(admin.id),
      email: admin.email,
      name: admin.name,
      role: admin.role || 'admin',
    },
    config.jwtSecret,
    {
      expiresIn: config.jwtExpiresIn,
      issuer: 'milex-construction-api',
      audience: 'milex-construction-admin',
    }
  );
}

function extractToken(req) {
  // Primary: HttpOnly cookie
  if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }
  return null;
}

function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret, {
      issuer: 'milex-construction-api',
      audience: 'milex-construction-admin',
    });

    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    req.admin = {
      id: Number(payload.sub),
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

module.exports = {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  getClearCookieOptions,
  signAdminToken,
  requireAdmin,
};
