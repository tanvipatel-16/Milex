const fs = require('fs');
const path = require('path');
const request = require('supertest');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  checkDatabaseHealth: jest.fn().mockResolvedValue(true),
  pool: { end: jest.fn() },
}));

const db = require('../src/config/db');
const { createApp } = require('../src/app');
const { config } = require('../src/config/env');
const { signAdminToken, AUTH_COOKIE_NAME } = require('../src/middleware/auth');
const { generateCsrfToken, CSRF_COOKIE_NAME } = require('../src/middleware/csrf');

function getAdminCookies() {
  const token = signAdminToken({
    id: 1,
    email: 'admin@milexconstruction.example',
    name: 'Riddhesh Patel',
    role: 'admin',
  });
  const csrf = generateCsrfToken();
  return {
    csrf,
    cookieHeader: `${AUTH_COOKIE_NAME}=${token}; ${CSRF_COOKIE_NAME}=${csrf}`,
  };
}

// Valid minimal PNG magic bytes
const TINY_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

describe('Projects Gallery API (/api/projects)', () => {
  afterAll(() => {
    if (fs.existsSync(config.uploadDir)) {
      fs.rmSync(config.uploadDir, { recursive: true, force: true });
    }
  });

  test('GET /api/projects is public and supports category filter', async () => {
    const app = createApp();
    db.query.mockResolvedValueOnce({
      rows: [{ id: 1, title: 'Sample House', category: 'House', location: 'Gota' }],
    });

    const res = await request(app).get('/api/projects?category=House');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(db.query.mock.calls[0][1]).toEqual(['House']);
  });

  test('GET /api/projects rejects invalid category filter', async () => {
    const app = createApp();
    const res = await request(app).get('/api/projects?category=InvalidType');
    expect(res.status).toBe(400);
  });

  test('POST /api/projects requires authentication', async () => {
    const app = createApp();
    const res = await request(app).post('/api/projects').send({
      title: 'Unauthorized Project',
      category: 'House',
      location: 'Gota',
      image_url: '/images/project-house-1.svg',
    });

    expect(res.status).toBe(401);
  });

  test('POST /api/projects rejects spoofed non-image upload (magic-byte check)', async () => {
    const app = createApp();
    const { cookieHeader, csrf } = getAdminCookies();

    const fakeImage = Buffer.from('<script>alert("xss")</script>');

    const res = await request(app)
      .post('/api/projects')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrf)
      .field('title', 'Spoofed Upload')
      .field('category', 'Commercial')
      .field('location', 'Ahmedabad')
      .attach('image', fakeImage, { filename: 'evil.png', contentType: 'image/png' });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('signature verification');
  });

  test('POST /api/projects rejects disallowed file extension (.svg / .exe)', async () => {
    const app = createApp();
    const { cookieHeader, csrf } = getAdminCookies();

    const res = await request(app)
      .post('/api/projects')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrf)
      .field('title', 'Bad File Type')
      .field('category', 'Godown')
      .field('location', 'Himatnagar')
      .attach('image', Buffer.from('<svg></svg>'), {
        filename: 'vector.svg',
        contentType: 'image/svg+xml',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Only JPG, PNG, and WEBP');
  });

  test('POST /api/projects accepts valid PNG upload and generates random filename', async () => {
    const app = createApp();
    const { cookieHeader, csrf } = getAdminCookies();

    db.query.mockImplementationOnce(async (_sql, params) => ({
      rows: [
        {
          id: 9,
          title: params[0],
          category: params[1],
          location: params[2],
          image_url: params[6],
          is_placeholder: params[8],
        },
      ],
    }));

    const res = await request(app)
      .post('/api/projects')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrf)
      .field('title', 'Real Warehouse Project')
      .field('category', 'Godown')
      .field('location', 'Changodar, Ahmedabad')
      .attach('image', TINY_PNG, { filename: 'my-original-name.png', contentType: 'image/png' });

    expect(res.status).toBe(201);
    expect(res.body.project.image_url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
    expect(res.body.project.image_url).not.toContain('my-original-name');

    // Verify file exists in test upload dir
    const savedName = path.basename(res.body.project.image_url);
    expect(fs.existsSync(path.join(config.uploadDir, savedName))).toBe(true);
  });

  test('DELETE /api/projects/:id requires CSRF and deletes record', async () => {
    const app = createApp();
    const { cookieHeader, csrf } = getAdminCookies();
    db.query.mockResolvedValueOnce({ rows: [{ id: 9, image_filename: null }] });

    const res = await request(app)
      .delete('/api/projects/9')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrf);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(9);
  });
});
