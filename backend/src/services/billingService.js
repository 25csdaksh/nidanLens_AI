import crypto from 'node:crypto';
import { Subscription } from '../models/Subscription.js';
import { PLANS } from '../config/plans.js';

export function currentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

export function verifyRazorpayCheckoutSignature(orderId, paymentId, signature, secret) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret) {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export async function getOrCreateSubscription(userId) {
  const periodKey = currentMonthKey();
  let sub = await Subscription.findOne({ userId });
  if (!sub) {
    sub = await Subscription.create({
      userId,
      plan: 'free',
      status: 'active',
      usage: { reportsThisMonth: 0, aiChatsThisMonth: 0, periodKey },
    });
  } else if (sub.usage?.periodKey !== periodKey) {
    sub.usage = { reportsThisMonth: 0, aiChatsThisMonth: 0, periodKey };
    await sub.save();
  }
  return sub;
}

export async function checkAndIncrementUsage(userId, metric /* 'reportsThisMonth' | 'aiChatsThisMonth' */) {
  const sub = await getOrCreateSubscription(userId);
  const planConfig = PLANS[sub.plan] || PLANS.free;
  const limit =
    metric === 'reportsThisMonth' ? planConfig.limits.monthlyReports : planConfig.limits.monthlyAiChats;

  if ((sub.usage?.[metric] || 0) >= limit) {
    return { allowed: false, limit, current: sub.usage[metric], plan: sub.plan };
  }

  const updated = await Subscription.findOneAndUpdate(
    { userId, [`usage.${metric}`]: { $lt: limit } },
    { $inc: { [`usage.${metric}`]: 1 } },
    { new: true }
  );

  if (!updated) {
    return { allowed: false, limit, current: limit, plan: sub.plan };
  }
  return { allowed: true, limit, current: updated.usage[metric], plan: updated.plan };
}
