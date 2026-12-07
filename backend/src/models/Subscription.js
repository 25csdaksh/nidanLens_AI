import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    plan: { type: String, enum: ['free', 'premium'], default: 'free', index: true },
    status: {
      type: String,
      enum: ['active', 'canceled', 'expired', 'past_due', 'pending'],
      default: 'active',
      index: true,
    },
    billingProvider: { type: String, enum: ['none', 'razorpay'], default: 'none' },
    providerCustomerId: { type: String },
    providerSubscriptionId: { type: String },
    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: { type: Date },
    canceledAt: { type: Date },
    usage: {
      reportsThisMonth: { type: Number, default: 0, min: 0 },
      aiChatsThisMonth: { type: Number, default: 0, min: 0 },
      periodKey: { type: String }, // e.g., "2026-12"
    },
  },
  { timestamps: true }
);

export const Subscription = mongoose.model('Subscription', subscriptionSchema);
