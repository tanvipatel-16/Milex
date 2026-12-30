'use strict';
const path = require('path');
const express = require('express');
const { createStore, STATUSES } = require('./db');
const { verifyPassword, signSession, verifySession, parseCookies } = require('./auth');

const ROOT = __dirname;
const SESSION_COOKIE = 'milex_admin';
const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

function rateLimit(max, windowMs) {
  const hits = new Map();
  return function (req, res, next) {
    const now = Date.now();
    const key = req.ip || 'unknown';
    const list = (hits.get(key) || []).filter(function (t) { return now - t < windowMs; });
    if (list.length >= max) {
      return res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
    }
    list.push(now);
    hits.set(key, list);
    next();
  };
}

function clean(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

function createApp(store) {
  const app = express();
  const db = store || createStore();
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminHash = process.env.ADMIN_PASSWORD_HASH || '';
  const sessionSecret = process.env.SESSION_SECRET || '';
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1); // Render sits behind one proxy

  // Security headers on every response.
  app.use(function (req, res, next) {
    res.set({
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: https:",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ].join('; '),
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
    });
    if (isProd) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  // ---- Public API -------------------------------------------------------
  app.get('/api/health', function (req, res) {
    res.json({ ok: true, db: db.kind });
  });

  app.post('/api/inquiries', rateLimit(5, 15 * 60 * 1000), async function (req, res) {
    try {
      const body = req.body || {};
      if (body.website) return res.status(201).json({ ok: true }); // honeypot: silently drop bots
      const name = clean(body.name, 80);
      const phone = clean(body.phone, 20);
      const build = clean(body.build, 120);
      const place = clean(body.place, 80);
      if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
      if (!/^[+0-9][0-9\s-]{9,18}$/.test(phone) || phone.replace(/\D/g, '').length < 10) {
        return res.status(400).json({ error: 'Please enter a valid phone number.' });
      }
      if (build.length < 2) return res.status(400).json({ error: 'Please tell us what you want to build.' });
      const row = await db.addInquiry({ name: name, phone: phone, build: build, place: place });
      res.status(201).json({ ok: true, id: row.id });
    } catch (e) {
      console.error('[milex] inquiry failed:', e.message);
      res.status(500).json({ error: 'Could not send right now. Please call 93282 00266.' });
    }
  });

  app.get('/api/projects', async function (req, res) {
    try {
      res.json({ projects: await db.listProjects() });
    } catch (e) {
      res.json({ projects: [] });
    }
  });

  // ---- Admin auth -------------------------------------------------------
  function requireAdmin(req, res, next) {
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySession(cookies[SESSION_COOKIE], sessionSecret);
    if (!session || session.user !== adminUser) {
      return res.status(401).json({ error: 'Please sign in again.' });
    }
    next();
  }

  app.post('/api/admin/login', rateLimit(10, 15 * 60 * 1000), function (req, res) {
    if (!adminHash || !sessionSecret) {
      return res.status(503).json({ error: 'Admin login is not configured yet (ADMIN_PASSWORD_HASH / SESSION_SECRET).' });
    }
    const body = req.body || {};
    const user = clean(body.username, 80);
    const password = String(body.password || '');
    if (user !== adminUser || !verifyPassword(password, adminHash)) {
      return res.status(401).json({ error: 'Wrong username or password.' });
    }
    const value = signSession({ user: adminUser, exp: Date.now() + SESSION_MS }, sessionSecret);
    const secure = isProd || req.secure ? '; Secure' : '';
    res.set('Set-Cookie', SESSION_COOKIE + '=' + encodeURIComponent(value) +
      '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + (SESSION_MS / 1000) + secure);
    res.json({ ok: true });
  });

  app.post('/api/admin/logout', function (req, res) {
    res.set('Set-Cookie', SESSION_COOKIE + '=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdmin, function (req, res) {
    res.json({ ok: true, user: adminUser });
  });

  // ---- Admin data -------------------------------------------------------
  app.get('/api/admin/inquiries', requireAdmin, async function (req, res) {
    try {
      res.json({ inquiries: await db.listInquiries() });
    } catch (e) {
      console.error('[milex] list inquiries failed:', e.message);
      res.status(500).json({ error: 'Could not load inquiries.' });
    }
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, async function (req, res) {
    const id = parseInt(req.params.id, 10);
    const status = clean((req.body || {}).status, 40);
    if (!id || STATUSES.indexOf(status) === -1) {
      return res.status(400).json({ error: 'Invalid inquiry or status.' });
    }
    try {
      const row = await db.updateInquiryStatus(id, status);
      if (!row) return res.status(404).json({ error: 'Inquiry not found.' });
      res.json({ ok: true, inquiry: row });
    } catch (e) {
      res.status(500).json({ error: 'Could not update status.' });
    }
  });

  app.post('/api/admin/projects', requireAdmin, async function (req, res) {
    const body = req.body || {};
    const title = clean(body.title, 120);
    const place = clean(body.place, 80);
    const status = body.status === 'Ongoing' ? 'Ongoing' : 'Completed';
    const imageUrl = clean(body.image_url, 500);
    if (title.length < 2) return res.status(400).json({ error: 'Please enter a project name.' });
    if (imageUrl && !/^https:\/\//.test(imageUrl)) {
      return res.status(400).json({ error: 'Photo link must start with https://' });
    }
    try {
      const row = await db.addProject({ title: title, place: place, status: status, image_url: imageUrl });
      res.status(201).json({ ok: true, project: row });
    } catch (e) {
      res.status(500).json({ error: 'Could not add project.' });
    }
  });

  app.delete('/api/admin/projects/:id', requireAdmin, async function (req, res) {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid project.' });
    try {
      const removed = await db.deleteProject(id);
      if (!removed) return res.status(404).json({ error: 'Project not found.' });
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: 'Could not delete project.' });
    }
  });

  // ---- Static site (allowlist only — never serve server files / .env) ---
  app.use('/assets', express.static(path.join(ROOT, 'assets'), { maxAge: '7d' }));
  ['index.html', 'admin.html', 'style.css', 'script.js'].forEach(function (file) {
    app.get('/' + file, function (req, res) { res.sendFile(path.join(ROOT, file)); });
  });
  app.get('/', function (req, res) { res.sendFile(path.join(ROOT, 'index.html')); });
  app.use(function (req, res) { res.status(404).send('Not found'); });

  app.locals.db = db;
  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = process.env.PORT || 3000;
  app.locals.db.init()
    .then(function () {
      app.listen(port, function () {
        console.log('[milex] listening on port ' + port + ' (db: ' + app.locals.db.kind + ')');
      });
    })
    .catch(function (e) {
      console.error('[milex] database init failed:', e.message);
      process.exit(1);
    });
}

module.exports = { createApp };
