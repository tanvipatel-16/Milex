const request = require('supertest');
const bcrypt = require('bcrypt');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  checkDatabaseHealth: jest.fn().mockResolvedValue(true),
  pool: { end: jest.fn() },
}));

const db = require('../src/config/db');
const { createApp } = require('../src/app');

describe('Auth API (/api/auth)', () => {
  let passwordHash;

  beforeAll(async () => {
    passwordHash = await bcrypt.hash('StrongPass@123', 4);
  });

  test('GET /api/auth/csrf issues CSRF token cookie and JSON body', async () => {
    const app = createApp();
    const res = await request(app).get('/api/auth/csrf');

    expect(res.status).toBe(200);
    expect(typeof res.body.csrfToken).toBe('string');
    expect(res.headers['set-cookie'].some((c) => c.startsWith('milex_csrf='))).toBe(true);
  });

  test('POST /api/auth/login succeeds with valid credentials and sets HttpOnly cookie', async () => {
    const app = createApp();
    db.query
      .mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            email: 'admin@milexconstruction.example',
            name: 'Riddhesh Patel',
            password_hash: passwordHash,
            role: 'admin',
            failed_login_attempts: 0,
            locked_until: null,
          },
        ],
      })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@milexconstruction.example', password: 'StrongPass@123' });

    expect(res.status).toBe(200);
    expect(res.body.admin.email).toBe('admin@milexconstruction.example');
    const authCookie = res.headers['set-cookie'].find((c) => c.startsWith('milex_auth='));
    expect(authCookie).toBeDefined();
    expect(authCookie).toContain('HttpOnly');
  });

  test('POST /api/auth/login fails with wrong password and decrements remaining attempts', async () => {
    const app = createApp();
    db.query
      .mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            email: 'admin@milexconstruction.example',
            name: 'Riddhesh Patel',
            password_hash: passwordHash,
            role: 'admin',
            failed_login_attempts: 0,
            locked_until: null,
          },
        ],
      })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@milexconstruction.example', password: 'WrongPassword' });

    expect(res.status).toBe(401);
    expect(res.body.error).toContain('4 attempt(s) remaining');
  });

  test('POST /api/auth/login locks account on 5th failed attempt', async () => {
    const app = createApp();
    db.query
      .mockResolvedValueOnce({
        rows: [
          {
            id: 1,
            email: 'admin@milexconstruction.example',
            name: 'Riddhesh Patel',
            password_hash: passwordHash,
            role: 'admin',
            failed_login_attempts: 4,
            locked_until: null,
          },
        ],
      })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@milexconstruction.example', password: 'WrongPassword' });

    expect(res.status).toBe(423);
    expect(res.body.error).toContain('Account locked');
  });

  test('POST /api/auth/login blocks already-locked account', async () => {
    const app = createApp();
    const futureLock = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    db.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          email: 'admin@milexconstruction.example',
          name: 'Riddhesh Patel',
          password_hash: passwordHash,
          role: 'admin',
          failed_login_attempts: 5,
          locked_until: futureLock,
        },
      ],
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@milexconstruction.example', password: 'StrongPass@123' });

    expect(res.status).toBe(423);
    expect(res.body.error).toContain('temporarily locked');
  });

  test('GET /api/auth/me rejects unauthenticated request', async () => {
    const app = createApp();
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
