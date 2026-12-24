const bcrypt = require('bcrypt');
const { query } = require('../config/db');
const { config } = require('../config/env');
const { loginSchema } = require('../validators/auth.validator');
const {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  getClearCookieOptions,
  signAdminToken,
} = require('../middleware/auth');

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: formatZodErrors(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    const { rows } = await query(
      `SELECT id, email, name, password_hash, role, failed_login_attempts, locked_until
       FROM admins
       WHERE email = $1`,
      [email]
    );

    const admin = rows[0];
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Check account lockout
    if (admin.locked_until && new Date(admin.locked_until).getTime() > Date.now()) {
      const remainingMinutes = Math.max(
        1,
        Math.ceil((new Date(admin.locked_until).getTime() - Date.now()) / 60000)
      );
      return res.status(423).json({
        error: `Account is temporarily locked due to multiple failed login attempts. Try again in ${remainingMinutes} minute(s).`,
        lockedUntil: admin.locked_until,
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      const nextAttempts = (admin.failed_login_attempts || 0) + 1;
      const shouldLock = nextAttempts >= config.accountLockMaxAttempts;
      const lockedUntil = shouldLock
        ? new Date(Date.now() + config.accountLockDurationMinutes * 60 * 1000)
        : null;

      await query(
        `UPDATE admins
         SET failed_login_attempts = $1,
             locked_until = $2,
             updated_at = NOW()
         WHERE id = $3`,
        [nextAttempts, lockedUntil, admin.id]
      );

      if (shouldLock) {
        return res.status(423).json({
          error: `Account locked for ${config.accountLockDurationMinutes} minutes after ${config.accountLockMaxAttempts} failed login attempts.`,
          lockedUntil,
        });
      }

      const attemptsLeft = config.accountLockMaxAttempts - nextAttempts;
      return res.status(401).json({
        error: `Invalid email or password. ${attemptsLeft} attempt(s) remaining before temporary lockout.`,
      });
    }

    // Successful login: reset lockout counters
    await query(
      `UPDATE admins
       SET failed_login_attempts = 0,
           locked_until = NULL,
           last_login_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [admin.id]
    );

    const token = signAdminToken(admin);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      message: 'Login successful.',
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  return res.status(200).json({ message: 'Logged out successfully.' });
}

function me(req, res) {
  return res.status(200).json({ admin: req.admin });
}

module.exports = { login, logout, me };
