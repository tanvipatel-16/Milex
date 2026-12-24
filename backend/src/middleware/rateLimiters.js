const rateLimit = require('express-rate-limit');
const { config } = require('../config/env');

function createInquiryLimiter() {
  return rateLimit({
    windowMs: config.inquiryRateLimitWindowMs,
    max: config.inquiryRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many inquiries submitted from this IP. Please try again after 1 hour or call us directly.',
    },
  });
}

function createLoginLimiter() {
  return rateLimit({
    windowMs: config.loginRateLimitWindowMs,
    max: config.loginRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many login attempts from this IP. Please try again later.',
    },
  });
}

module.exports = {
  createInquiryLimiter,
  createLoginLimiter,
};
