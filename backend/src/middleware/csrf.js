const crypto = require('crypto');
const { config } = require('../config/env');

const CSRF_COOKIE_NAME = 'milex_csrf';

function generateCsrfToken() {
  const nonce = crypto.randomBytes(24).toString('hex');
  const signature = crypto
    .createHmac('sha256', config.csrfSecret)
    .update(nonce)
    .digest('hex');
  return `${nonce}.${signature}`;
}

function isValidSignedToken(token) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [nonce, signature] = parts;
  if (!nonce || !signature || nonce.length !== 48 || signature.length !== 64) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', config.csrfSecret)
    .update(nonce)
    .digest('hex');

  const sigBuf = Buffer.from(signature, 'hex');
  const expBuf = Buffer.from(expected, 'hex');
  if (sigBuf.length !== expBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function getCsrfCookieOptions() {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    path: '/',
    maxAge: 2 * 60 * 60 * 1000, // 2 hours
  };
}

/**
 * Endpoint handler: issues a signed double-submit CSRF token in an HttpOnly cookie
 * and returns the same token in JSON so the SPA can attach it via X-CSRF-Token.
 */
function issueCsrfToken(req, res) {
  const token = generateCsrfToken();
  res.cookie(CSRF_COOKIE_NAME, token, getCsrfCookieOptions());
  return res.status(200).json({ csrfToken: token });
}

/**
 * Middleware: protects state-changing admin routes (POST/PUT/PATCH/DELETE).
 * Verifies X-CSRF-Token header matches the signed HttpOnly cookie using timing-safe comparison.
 */
function requireCsrf(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const cookieToken = req.cookies ? req.cookies[CSRF_COOKIE_NAME] : null;
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || typeof headerToken !== 'string') {
    return res.status(403).json({ error: 'Missing CSRF token.' });
  }

  if (!isValidSignedToken(cookieToken) || !isValidSignedToken(headerToken)) {
    return res.status(403).json({ error: 'Invalid CSRF token.' });
  }

  const cookieBuf = Buffer.from(cookieToken, 'utf8');
  const headerBuf = Buffer.from(headerToken, 'utf8');
  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    return res.status(403).json({ error: 'CSRF token mismatch.' });
  }

  return next();
}

module.exports = {
  CSRF_COOKIE_NAME,
  issueCsrfToken,
  requireCsrf,
  generateCsrfToken,
};
