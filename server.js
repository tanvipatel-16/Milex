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
    if (hits.size > 10000) { // keep memory bounded under attack
      hits.forEach(function (v, k) { if (!v.length || now - v[v.length - 1] >= windowMs) hits.delete(k); });
    }
    next();
  };
}

function clean(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}


const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB after client-side compression
// Accept only real JPEG/PNG/WebP images (magic bytes checked, not just the
// claimed type) sent as a base64 data URL from the admin gallery upload.
function parsePhotoDataUrl(value) {
  if (!value) return null;
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(String(value));
  if (!m) return { error: 'Please choose a JPG, PNG or WebP photo.' };
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length) return { error: 'That photo could not be read. Please choose it again.' };
  if (buf.length > MAX_PHOTO_BYTES) return { error: 'Photo is too large (max 5 MB). Please choose a smaller photo.' };
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  const ok = (m[1] === 'jpeg' && isJpeg) || (m[1] === 'png' && isPng) || (m[1] === 'webp' && isWebp);
  if (!ok) return { error: 'That file is not a valid photo. Please choose a JPG or PNG from your gallery.' };
  return { data: buf, type: 'image/' + m[1] };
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
        "object-src 'none'",
        "manifest-src 'self'",
        "worker-src 'self'",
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

  function sameOrigin(req) {
    const origin = req.headers.origin;
    if (!origin) return true; // non-browser clients; cookie is SameSite=Lax too
    try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
  }

  function requireAdmin(req, res, next) {
    if (req.method !== 'GET' && !sameOrigin(req)) {
      return res.status(403).json({ error: 'Request blocked.' });
    }
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySession(cookies[SESSION_COOKIE], sessionSecret);
    if (!session || session.user !== adminUser) {
      return res.status(401).json({ error: 'Please sign in again.' });
    }
    next();
  }

  // Project photo upload: auth first, then a larger JSON limit just for this
  // route (base64 photo). Everything else keeps the small 32kb limit below.
  app.post('/api/admin/projects', rateLimit(30, 15 * 60 * 1000), requireAdmin, express.json({ limit: '7mb' }), async function (req, res) {
    const body = req.body || {};
    const title = clean(body.title, 120);
    const place = clean(body.place, 80);
    const status = body.status === 'Ongoing' ? 'Ongoing' : 'Completed';
    const imageUrl = clean(body.image_url, 500);
    if (title.length < 2) return res.status(400).json({ error: 'Please enter a project name.' });
    if (imageUrl && !/^https:\/\//.test(imageUrl)) {
      return res.status(400).json({ error: 'Photo link must start with https://' });
    }
    const photo = parsePhotoDataUrl(body.photo_data);
    if (photo && photo.error) return res.status(400).json({ error: photo.error });
    try {
      const row = await db.addProject({
        title: title, place: place, status: status, image_url: imageUrl,
        photo_data: photo ? photo.data : null, photo_type: photo ? photo.type : ''
      });
      res.status(201).json({ ok: true, project: row });
    } catch (e) {
      console.error('[milex] add project failed:', e.message);
      res.status(500).json({ error: 'Could not add project.' });
    }
  });

  app.use(express.json({ limit: '32kb' }));

  // ---- Public API -------------------------------------------------------
  app.get('/api/health', async function (req, res) {
    let dbOk = true;
    try {
      await Promise.race([
        db.ping(),
        new Promise(function (_, reject) { setTimeout(function () { reject(new Error('timeout')); }, 3000); })
      ]);
    } catch (e) { dbOk = false; }
    // Always 200: the public site must stay up even if the database blips;
    // restarting would not fix Neon and would take the site down too.
    res.json({ ok: true, db: db.kind, dbOk: dbOk });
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

  // Uploaded project photo (stored in PostgreSQL; id never changes content).
  app.get('/api/projects/:id/photo', async function (req, res) {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(404).send('Not found');
    try {
      const photo = await db.getProjectPhoto(id);
      if (!photo) return res.status(404).send('Not found');
      res.set({
        'Content-Type': photo.type || 'image/jpeg',
        'Content-Length': photo.data.length,
        'Content-Disposition': 'inline',
        'Cache-Control': 'public, max-age=86400, immutable'
      });
      res.send(photo.data);
    } catch (e) {
      res.status(404).send('Not found');
    }
  });

  // ---- Admin auth -------------------------------------------------------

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
    const secure = isProd || req.secure ? '; Secure' : '';
    res.set('Set-Cookie', SESSION_COOKIE + '=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + secure);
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

  app.use(function (err, req, res, next) {
    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Photo is too large (max 5 MB). Please choose a smaller photo.' });
    }
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Something went wrong. Please try again.' });
    }
    next(err);
  });

  // SEO: robots, sitemap, share image (first project photo from projects-data.js)
  const SITE_URL = (process.env.SITE_URL || 'https://milex-construction.onrender.com').replace(/\/$/, '');
  app.get('/robots.txt', function (req, res) {
    res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /api/\n\nSitemap: ' + SITE_URL + '/sitemap.xml\n');
  });
  app.get('/sitemap.xml', function (req, res) {
    const pages = ['', 'contact.html', 'privacy.html', 'terms.html'];
    res.type('application/xml').send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      pages.map(function (p) { return '  <url><loc>' + SITE_URL + '/' + p + '</loc></url>\n'; }).join('') + '</urlset>\n');
  });
  let ogImage = null;
  app.get('/og-image.jpg', function (req, res) {
    try {
      if (!ogImage) ogImage = Buffer.from(require('./og-image.js'), 'base64');
      res.set({ 'Content-Type': 'image/jpeg', 'Content-Length': ogImage.length, 'Cache-Control': 'public, max-age=86400' });
      res.send(ogImage);
    } catch (e) { res.status(404).send('Not found'); }
  });

  // ---- Static site (allowlist only — never serve server files / .env) ---
  app.use('/assets', express.static(path.join(ROOT, 'assets'), { maxAge: '7d' }));
  ['index.html', 'admin.html', 'contact.html', 'privacy.html', 'terms.html', 'style.css', 'script.js', 'projects-data.js', 'robots.txt', 'sitemap.xml'].forEach(function (file) {
    app.get('/' + file, function (req, res) { res.sendFile(path.join(ROOT, file)); });
  });
  app.get('/', function (req, res) { res.sendFile(path.join(ROOT, 'index.html')); });
  app.use(function (req, res) { res.status(404).send('Not found'); });

  // Last-resort error handler: generic message, never a stack trace.
  app.use(function (err, req, res, next) {
    console.error('[milex] unhandled error:', err && err.message);
    if (res.headersSent) return next(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  app.locals.db = db;
  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = process.env.PORT || 3000;
  // Start listening first so the public website stays up even if the
  // database is briefly unreachable; keep retrying init in the background.
  app.listen(port, function () {
    console.log('[milex] listening on port ' + port + ' (db: ' + app.locals.db.kind + ')');
  });
  (function initDb(attempt) {
    app.locals.db.init()
      .then(function () { console.log('[milex] database ready'); })
      .catch(function (e) {
        console.error('[milex] database init failed (attempt ' + attempt + '):', e.message);
        setTimeout(function () { initDb(attempt + 1); }, Math.min(60000, 5000 * attempt));
      });
  })(1);
  process.on('unhandledRejection', function (e) {
    console.error('[milex] unhandled rejection:', e && e.message);
  });
}

module.exports = { createApp };
