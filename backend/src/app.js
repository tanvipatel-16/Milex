const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { config } = require('./config/env');
const { httpsRedirect } = require('./middleware/httpsRedirect');
const { ensureUploadDir } = require('./middleware/upload');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const healthRoutes = require('./routes/health.routes');
const { createAuthRouter } = require('./routes/auth.routes');
const { createInquiryRouter } = require('./routes/inquiry.routes');
const { createProjectRouter } = require('./routes/project.routes');

function createApp() {
  const app = express();

  // Trust reverse proxy headers (Render, Nginx, etc.) so req.ip and req.secure are accurate
  if (config.trustProxy > 0) {
    app.set('trust proxy', config.trustProxy);
  }

  app.disable('x-powered-by');

  // Enforce HTTPS in production
  app.use(httpsRedirect);

  // Security headers + strict CSP
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'", ...config.corsOrigins],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hsts: config.isProduction
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  // Restrict CORS strictly to configured frontend origin(s)
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow server-to-server requests / curl / same-origin health probes with no Origin header
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (config.corsOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked for origin: ${origin}`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
      exposedHeaders: ['Content-Disposition'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '250kb' }));
  app.use(express.urlencoded({ extended: false, limit: '250kb' }));

  // Ensure upload folder exists and serve uploaded project images safely
  ensureUploadDir();
  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
      next();
    },
    express.static(config.uploadDir, {
      dotfiles: 'ignore',
      index: false,
      fallthrough: false,
    })
  );

  // Routes
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', createAuthRouter());
  app.use('/api/inquiries', createInquiryRouter());
  app.use('/api/projects', createProjectRouter());

  // 404 + central error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
