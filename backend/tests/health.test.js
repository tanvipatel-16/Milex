const request = require('supertest');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  checkDatabaseHealth: jest.fn(),
  pool: { end: jest.fn() },
}));

const db = require('../src/config/db');
const { createApp } = require('../src/app');

describe('GET /api/health & Security Headers', () => {
  const app = createApp();

  test('returns 200 OK when database is connected', async () => {
    db.checkDatabaseHealth.mockResolvedValueOnce(true);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      service: 'milex-construction-api',
      database: 'connected',
    });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('returns 503 when database check fails', async () => {
    db.checkDatabaseHealth.mockRejectedValueOnce(new Error('DB down'));

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body.status).toBe('error');
    expect(res.body.database).toBe('disconnected');
  });

  test('blocks disallowed CORS origins', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-attacker.example');

    expect(res.status).toBe(403);
  });

  test('returns JSON 404 for unknown API route', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toContain('Route not found');
  });
});
