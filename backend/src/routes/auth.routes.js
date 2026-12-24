const express = require('express');
const { login, logout, me } = require('../controllers/auth.controller');
const { requireAdmin } = require('../middleware/auth');
const { issueCsrfToken, requireCsrf } = require('../middleware/csrf');
const { createLoginLimiter } = require('../middleware/rateLimiters');

function createAuthRouter() {
  const router = express.Router();
  const loginLimiter = createLoginLimiter();

  // Issue double-submit CSRF token for SPA admin actions
  router.get('/csrf', issueCsrfToken);

  // Admin login (rate-limited + account lockout after 5 failed attempts)
  router.post('/login', loginLimiter, login);

  // Protected session endpoints
  router.get('/me', requireAdmin, me);
  router.post('/logout', requireAdmin, requireCsrf, logout);

  return router;
}

module.exports = { createAuthRouter };
