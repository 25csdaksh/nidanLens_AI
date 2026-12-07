import request from 'supertest';
import app from '../src/app.js';

describe('Feedback API Authorization', () => {
  it('POST /api/v1/feedback requires authentication', async () => {
    const res = await request(app)
      .post('/api/v1/feedback')
      .send({ rating: 5, category: 'worked_well', comment: 'Great UI' });
    expect(res.status).toBe(401);
  });
});
