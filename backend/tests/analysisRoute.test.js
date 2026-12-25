import request from 'supertest';
import app from '../src/app.js';

describe('Analysis Route & Authorization', () => {
  it('GET /api/v1/reports/123/analysis requires authentication (401)', async () => {
    const res = await request(app).get('/api/v1/reports/123/analysis');
    expect(res.status).toBe(401);
  });

  it('GET /analysis (unmounted root path) returns 404', async () => {
    const res = await request(app).get('/analysis');
    expect(res.status).toBe(404);
  });
});
