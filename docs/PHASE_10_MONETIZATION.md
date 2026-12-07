# Phase 10 — SaaS Monetization & Subscription Infrastructure

## Plans & Quotas (`backend/src/config/plans.js`)
- **Free Plan** (`₹0/month`): 5 report analyses/month, 20 AI assistant chats/month.
- **Premium Plan** (`₹499/month`, configurable via `PREMIUM_MONTHLY_PRICE_INR`): 100 report analyses/month, 500 AI assistant chats/month, report comparison, longitudinal trends, multilingual AI.

## Razorpay Integration & Security
- **Orders**: `POST /api/v1/billing/create-order` creates Razorpay orders server-side using `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- **Webhooks**: `POST /api/v1/billing/webhook` verifies `x-razorpay-signature` using HMAC-SHA256 (`RAZORPAY_WEBHOOK_SECRET`) and deduplicates events via `PaymentEvent.eventId`.
- **No Card Storage**: Raw card numbers, CVVs, and payment credentials are never stored.
