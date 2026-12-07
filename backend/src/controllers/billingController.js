import { PLANS } from '../config/plans.js';
import { Subscription } from '../models/Subscription.js';
import { PaymentEvent } from '../models/PaymentEvent.js';
import {
  getOrCreateSubscription,
  verifyRazorpayWebhookSignature,
} from '../services/billingService.js';

export function getPlans(_req, res) {
  res.json({ success: true, data: { plans: Object.values(PLANS) } });
}

export async function getMyBilling(req, res, next) {
  try {
    const subscription = await getOrCreateSubscription(req.user._id);
    const payments = await PaymentEvent.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: { subscription, payments, plans: PLANS } });
  } catch (err) {
    next(err);
  }
}

export async function createCheckoutOrder(req, res, next) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay payment gateway is not configured in this environment.',
      });
    }

    const amountPaise = PLANS.premium.monthlyPriceInr * 100;
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const resp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `nl_${req.user._id}_${Date.now()}`,
        notes: { userId: String(req.user._id), plan: 'premium' },
      }),
    });

    if (!resp.ok) {
      return res.status(502).json({ success: false, message: 'Failed to create Razorpay order.' });
    }
    const order = await resp.json();
    res.json({ success: true, data: { order, keyId } });
  } catch (err) {
    next(err);
  }
}

export async function handleWebhook(req, res, next) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
      return res.status(401).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const eventId = req.headers['x-razorpay-event-id'] || event.id || `${event.event}_${Date.now()}`;

    const existing = await PaymentEvent.findOne({ eventId });
    if (existing) {
      return res.json({ success: true, message: 'Duplicate event ignored' });
    }

    const notes = event.payload?.payment?.entity?.notes || {};
    const userId = notes.userId;

    if (event.event === 'payment.captured' && userId) {
      await Subscription.findOneAndUpdate(
        { userId },
        {
          plan: 'premium',
          status: 'active',
          billingProvider: 'razorpay',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        { upsert: true }
      );
      await PaymentEvent.create({
        eventId,
        userId,
        eventType: event.event,
        amountInr: (event.payload?.payment?.entity?.amount || 0) / 100,
        status: 'captured',
      });
    } else if (event.event === 'payment.failed' && userId) {
      await PaymentEvent.create({
        eventId,
        userId,
        eventType: event.event,
        amountInr: (event.payload?.payment?.entity?.amount || 0) / 100,
        status: 'failed',
      });
    }

    res.json({ success: true, received: true });
  } catch (err) {
    next(err);
  }
}

export async function cancelSubscription(req, res, next) {
  try {
    const sub = await Subscription.findOneAndUpdate(
      { userId: req.user._id },
      { status: 'canceled', canceledAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: { subscription: sub } });
  } catch (err) {
    next(err);
  }
}
