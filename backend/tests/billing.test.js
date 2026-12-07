import crypto from 'node:crypto';
import request from 'supertest';
import app from '../src/app.js';
import {
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from '../src/services/billingService.js';

describe('Billing & Razorpay Signature Verification', () => {
  it('verifies valid Razorpay checkout signature', () => {
    const secret = 'test_secret';
    const sig = crypto.createHmac('sha256', secret).update('order_123|pay_456').digest('hex');
    expect(verifyRazorpayCheckoutSignature('order_123', 'pay_456', sig, secret)).toBe(true);
    expect(verifyRazorpayCheckoutSignature('order_123', 'pay_456', 'bad_sig', secret)).toBe(false);
  });

  it('verifies valid Razorpay webhook signature', () => {
    const secret = 'webhook_secret';
    const body = JSON.stringify({ event: 'payment.captured' });
    const sig = crypto.createHmac('sha256', secret).update(body).digest('hex');
    expect(verifyRazorpayWebhookSignature(body, sig, secret)).toBe(true);
  });

  it('GET /api/v1/billing/plans returns Free and Premium plans', async () => {
    const res = await request(app).get('/api/v1/billing/plans');
    expect(res.status).toBe(200);
    expect(res.body.data.plans).toHaveLength(2);
  });

  it('GET /api/v1/billing/me requires authentication', async () => {
    const res = await request(app).get('/api/v1/billing/me');
    expect(res.status).toBe(401);
  });
});
