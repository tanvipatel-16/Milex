'use strict';
// End-to-end API test with the in-memory store and a test-only admin password.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert');
const { hashPassword } = require('../auth');
const { createMemoryStore } = require('../db');

process.env.ADMIN_USERNAME = 'admin';
process.env.ADMIN_PASSWORD_HASH = hashPassword('test-only-password');
process.env.SESSION_SECRET = 'test-only-session-secret';
delete process.env.DATABASE_URL;
delete process.env.NODE_ENV;

const { createApp } = require('../server');

let server;
let base;
let cookie = '';

test.before(async function () {
  const app = createApp(createMemoryStore());
  await app.locals.db.init();
  server = app.listen(0);
  base = 'http://127.0.0.1:' + server.address().port;
});
test.after(function () { server.close(); });

async function call(path, options) {
  const res = await fetch(base + path, Object.assign({
    headers: { 'Content-Type': 'application/json', Cookie: cookie }
  }, options || {}));
  const data = await res.json().catch(function () { return {}; });
  return { res: res, data: data };
}

test('health + pages + security headers', async function () {
  const health = await call('/api/health');
  assert.strictEqual(health.res.status, 200);
  assert.strictEqual(health.data.db, 'memory');

  for (const page of ['/', '/admin.html', '/style.css', '/script.js', '/projects-data.js', '/assets/logo.svg']) {
    const res = await fetch(base + page);
    assert.strictEqual(res.status, 200, page);
    assert.match(res.headers.get('content-security-policy') || '', /default-src 'self'/);
    assert.strictEqual(res.headers.get('x-content-type-options'), 'nosniff');
  }
  // Server files must never be served.
  for (const secret of ['/server.js', '/package.json', '/.env.example', '/db.js']) {
    const res = await fetch(base + secret);
    assert.strictEqual(res.status, 404, secret);
  }
});

test('inquiry submit -> admin login -> list -> status change', async function () {
  const bad = await call('/api/inquiries', {
    method: 'POST', body: JSON.stringify({ name: 'A', phone: '123', build: '' })
  });
  assert.strictEqual(bad.res.status, 400);

  const created = await call('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify({ name: 'Test Customer', phone: '+91 98765 43210', build: 'Godown', place: 'Gandhinagar' })
  });
  assert.strictEqual(created.res.status, 201);
  const id = created.data.id;
  assert.ok(id);

  // Admin list is locked before login.
  const locked = await call('/api/admin/inquiries');
  assert.strictEqual(locked.res.status, 401);

  const wrong = await call('/api/admin/login', {
    method: 'POST', body: JSON.stringify({ username: 'admin', password: 'wrong-password' })
  });
  assert.strictEqual(wrong.res.status, 401);

  const login = await call('/api/admin/login', {
    method: 'POST', body: JSON.stringify({ username: 'admin', password: 'test-only-password' })
  });
  assert.strictEqual(login.res.status, 200);
  cookie = (login.res.headers.get('set-cookie') || '').split(';')[0];
  assert.match(cookie, /^milex_admin=/);
  assert.match(login.res.headers.get('set-cookie'), /HttpOnly/);

  const list = await call('/api/admin/inquiries');
  assert.strictEqual(list.res.status, 200);
  assert.strictEqual(list.data.inquiries.length, 1);
  assert.strictEqual(list.data.inquiries[0].name, 'Test Customer');
  assert.strictEqual(list.data.inquiries[0].status, 'New');

  const patched = await call('/api/admin/inquiries/' + id, {
    method: 'PATCH', body: JSON.stringify({ status: 'Contacted' })
  });
  assert.strictEqual(patched.res.status, 200);
  assert.strictEqual(patched.data.inquiry.status, 'Contacted');

  const badStatus = await call('/api/admin/inquiries/' + id, {
    method: 'PATCH', body: JSON.stringify({ status: 'Hacked' })
  });
  assert.strictEqual(badStatus.res.status, 400);
});

test('projects: gallery upload -> photo served -> public list -> delete', async function () {
  // 1x1 JPEG
  const jpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==';
  const uploaded = await call('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify({ title: 'House, Gota', place: 'Ahmedabad', status: 'Ongoing', photo_data: jpeg })
  });
  assert.strictEqual(uploaded.res.status, 201);
  assert.match(uploaded.data.project.image_url, /^\/api\/projects\/\d+\/photo$/);
  assert.strictEqual(uploaded.data.project.photo_data, undefined);

  const photoRes = await fetch(base + uploaded.data.project.image_url);
  assert.strictEqual(photoRes.status, 200);
  assert.strictEqual(photoRes.headers.get('content-type'), 'image/jpeg');
  assert.match(photoRes.headers.get('cache-control') || '', /max-age=86400/);
  const bytes = Buffer.from(await photoRes.arrayBuffer());
  assert.strictEqual(bytes[0], 0xff);
  assert.strictEqual(bytes[1], 0xd8);

  // Fake image (text renamed) is rejected by magic-byte check.
  const fake = await call('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify({ title: 'Fake', photo_data: 'data:image/jpeg;base64,' + Buffer.from('not a photo').toString('base64') })
  });
  assert.strictEqual(fake.res.status, 400);

  const removedUpload = await call('/api/admin/projects/' + uploaded.data.project.id, { method: 'DELETE' });
  assert.strictEqual(removedUpload.res.status, 200);
  const gone = await fetch(base + uploaded.data.project.image_url);
  assert.strictEqual(gone.status, 404);
});

test('projects: admin add -> public list -> delete', async function () {
  const created = await call('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify({ title: 'Godown, Gota', place: 'Ahmedabad', status: 'Completed', image_url: 'https://example.com/godown.jpg' })
  });
  assert.strictEqual(created.res.status, 201);

  const pub = await call('/api/projects');
  assert.strictEqual(pub.data.projects.length, 1);
  assert.strictEqual(pub.data.projects[0].title, 'Godown, Gota');

  const removed = await call('/api/admin/projects/' + created.data.project.id, { method: 'DELETE' });
  assert.strictEqual(removed.res.status, 200);
  const after = await call('/api/projects');
  assert.strictEqual(after.data.projects.length, 0);
});

test('security: malformed cookie and cross-origin admin request do not crash', async function () {
  const res = await fetch(base + '/api/admin/me', { headers: { Cookie: 'milex_admin=%E0%A4%A' } });
  assert.strictEqual(res.status, 401);
  const health = await fetch(base + '/api/health');
  assert.strictEqual(health.status, 200);
  const cross = await fetch(base + '/api/admin/projects/1', {
    method: 'DELETE',
    headers: { Cookie: cookie, Origin: 'https://evil.example.com' }
  });
  assert.strictEqual(cross.status, 403);
});
