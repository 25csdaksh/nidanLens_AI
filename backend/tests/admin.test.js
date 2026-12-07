import request from 'supertest';
import app from '../src/app.js';

describe('Admin RBAC Protection', () => {
  it('GET /api/v1/admin/overview rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/overview');
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/admin/audit-logs rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/audit-logs');
    expect(res.status).toBe(401);
  });
});
