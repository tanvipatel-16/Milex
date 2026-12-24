const request = require('supertest');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  checkDatabaseHealth: jest.fn().mockResolvedValue(true),
  pool: { end: jest.fn() },
}));

const db = require('../src/config/db');
const { createApp } = require('../src/app');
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

describe('Inquiries API', () => {
  test('POST /api/inquiries creates a valid inquiry and sanitizes HTML tags', async () => {
    const app = createApp();
    db.query.mockResolvedValueOnce({
      rows: [
        {
          id: 101,
          name: 'Amit Shah',
          mobile: '9876543210',
          work_type: 'House construction',
          location: 'Gota, Ahmedabad',
          message: 'Looking for 3BHK turnkey quote',
          is_read: false,
          created_at: new Date().toISOString(),
        },
      ],
    });

    const res = await request(app)
      .post('/api/inquiries')
      .send({
        name: '<b>Amit Shah</b>',
        mobile: '+91 98765 43210',
        work_type: 'House construction',
        location: 'Gota, Ahmedabad',
        message: '<script>alert(1)</script>Looking for 3BHK turnkey quote',
      });

    expect(res.status).toBe(201);
    expect(res.body.inquiry.id).toBe(101);

    // Ensure sanitized values were passed to parameterized SQL query
    const [sql, params] = db.query.mock.calls[0];
    expect(sql).toContain('$1');
    expect(params[0]).toBe('Amit Shah');
    expect(params[1]).toBe('9876543210');
    expect(params[4]).toBe('Looking for 3BHK turnkey quote');
  });

  test('POST /api/inquiries rejects invalid 10-digit mobile number', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/inquiries')
      .send({
        name: 'Ravi Patel',
        mobile: '12345',
        work_type: 'House construction',
        location: 'Gandhinagar',
        message: 'Test',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed.');
    expect(res.body.details.some((d) => d.field === 'mobile')).toBe(true);
    expect(db.query).not.toHaveBeenCalled();
  });

  test('POST /api/inquiries rejects mobile starting with invalid digit (e.g. 1234567890)', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/inquiries')
      .send({
        name: 'Ravi Patel',
        mobile: '1234567890',
        work_type: 'Renovation',
        location: 'Ahmedabad',
      });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.field === 'mobile')).toBe(true);
  });

  test('POST /api/inquiries rejects invalid work_type', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/inquiries')
      .send({
        name: 'Ravi Patel',
        mobile: '9876543210',
        work_type: 'Bridge Construction',
        location: 'Himatnagar',
      });

    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.field === 'work_type')).toBe(true);
  });

  test('POST /api/inquiries enforces rate limit of 5 requests per hour per IP', async () => {
    const app = createApp();
    db.query.mockResolvedValue({
      rows: [{ id: 1, name: 'Test', mobile: '9876543210', is_read: false }],
    });

    const payload = {
      name: 'Rate Test',
      mobile: '9876543210',
      work_type: 'Steel structures',
      location: 'Ahmedabad',
      message: 'Checking rate limiter',
    };

    for (let i = 0; i < 5; i += 1) {
      const okRes = await request(app).post('/api/inquiries').send(payload);
      expect(okRes.status).toBe(201);
    }

    const blockedRes = await request(app).post('/api/inquiries').send(payload);
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body.error).toContain('Too many inquiries');
  });

  test('GET /api/inquiries requires admin authentication', async () => {
    const app = createApp();
    const res = await request(app).get('/api/inquiries');
    expect(res.status).toBe(401);
  });

  test('GET /api/inquiries returns list for authenticated admin', async () => {
    const app = createApp();
    const { cookieHeader } = getAdminCookies();
    db.query.mockResolvedValueOnce({
      rows: [
        { id: 1, name: 'A', mobile: '9876543210', is_read: false },
        { id: 2, name: 'B', mobile: '9876543211', is_read: true },
      ],
    });

    const res = await request(app).get('/api/inquiries').set('Cookie', cookieHeader);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.unreadCount).toBe(1);
  });

  test('PATCH /api/inquiries/:id rejects missing CSRF token', async () => {
    const app = createApp();
    const { cookieHeader } = getAdminCookies();

    const res = await request(app)
      .patch('/api/inquiries/1')
      .set('Cookie', cookieHeader)
      .send({ is_read: true });

    expect(res.status).toBe(403);
    expect(res.body.error).toContain('CSRF');
  });

  test('PATCH /api/inquiries/:id marks inquiry as read with valid JWT + CSRF', async () => {
    const app = createApp();
    const { cookieHeader, csrf } = getAdminCookies();
    db.query.mockResolvedValueOnce({
      rows: [{ id: 1, is_read: true, read_at: new Date().toISOString() }],
    });

    const res = await request(app)
      .patch('/api/inquiries/1')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrf)
      .send({ is_read: true });

    expect(res.status).toBe(200);
    expect(res.body.inquiry.is_read).toBe(true);
  });

  test('DELETE /api/inquiries/:id deletes inquiry with valid JWT + CSRF', async () => {
    const app = createApp();
    const { cookieHeader, csrf } = getAdminCookies();
    db.query.mockResolvedValueOnce({ rows: [{ id: 5 }] });

    const res = await request(app)
      .delete('/api/inquiries/5')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrf);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(5);
  });

  test('GET /api/inquiries/export neutralizes CSV formula injection', async () => {
    const app = createApp();
    const { cookieHeader } = getAdminCookies();
    db.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          name: '=CMD|calc',
          mobile: '9876543210',
          work_type: 'House construction',
          location: 'Gota',
          message: '+SUM(A1:A2)',
          is_read: false,
          created_at: new Date('2026-01-10T10:00:00Z'),
          read_at: null,
        },
      ],
    });

    const res = await request(app).get('/api/inquiries/export').set('Cookie', cookieHeader);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('"\'=CMD|calc"');
    expect(res.text).toContain('"\'+SUM(A1:A2)"');
  });
});
