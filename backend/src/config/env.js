const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toBool(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function getCorsOrigins() {
  const raw = process.env.FRONTEND_URL || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: toInt(process.env.PORT, 5000),
  trustProxy: toInt(process.env.TRUST_PROXY, 0),
  enforceHttps: toBool(process.env.ENFORCE_HTTPS, process.env.NODE_ENV === 'production'),

  databaseUrl: process.env.DATABASE_URL || '',
  databaseSsl: toBool(process.env.DATABASE_SSL, process.env.NODE_ENV === 'production'),

  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  csrfSecret: process.env.CSRF_SECRET || '',

  cookieSecure: toBool(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production'),
  cookieSameSite: (process.env.COOKIE_SAMESITE || 'lax').toLowerCase(),

  corsOrigins: getCorsOrigins(),

  uploadDir: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads'),
  maxUploadBytes: toInt(process.env.MAX_UPLOAD_MB, 5) * 1024 * 1024,

  inquiryRateLimitMax: toInt(process.env.INQUIRY_RATE_LIMIT_MAX, 5),
  inquiryRateLimitWindowMs: toInt(process.env.INQUIRY_RATE_LIMIT_WINDOW_MS, 60 * 60 * 1000),
  loginRateLimitMax: toInt(process.env.LOGIN_RATE_LIMIT_MAX, 10),
  loginRateLimitWindowMs: toInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  accountLockMaxAttempts: toInt(process.env.ACCOUNT_LOCK_MAX_ATTEMPTS, 5),
  accountLockDurationMinutes: toInt(process.env.ACCOUNT_LOCK_DURATION_MINUTES, 15),
};

function validateRequiredEnv() {
  const missing = [];
  if (!config.databaseUrl) missing.push('DATABASE_URL');
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    missing.push('JWT_SECRET (minimum 32 characters)');
  }
  if (!config.csrfSecret || config.csrfSecret.length < 32) {
    missing.push('CSRF_SECRET (minimum 32 characters)');
  }

  if (missing.length > 0) {
    throw new Error(`Missing or weak required environment variables: ${missing.join(', ')}`);
  }
}

module.exports = { config, validateRequiredEnv };
