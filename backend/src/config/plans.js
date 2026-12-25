export const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    monthlyPriceInr: 0,
    isBetaProposedPrice: true,
    limits: {
      monthlyReports: Number(process.env.FREE_MONTHLY_REPORTS || 100),
      monthlyAiChats: Number(process.env.FREE_MONTHLY_CHATS || 500),
    },
    features: [
      'Up to 100 report analyses per month (Beta)',
      'Up to 500 AI assistant questions per month',
      'Basic report history',
      'Private document storage',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    monthlyPriceInr: Number(process.env.PREMIUM_MONTHLY_PRICE_INR || 499),
    isBetaProposedPrice: true,
    limits: {
      monthlyReports: Number(process.env.PREMIUM_MONTHLY_REPORTS || 100),
      monthlyAiChats: Number(process.env.PREMIUM_MONTHLY_CHATS || 500),
    },
    features: [
      'Up to 100 report analyses per month',
      'Up to 500 AI assistant questions per month',
      'Side-by-side report comparison',
      'Longitudinal health trend charts',
      'Multilingual AI explanations (English, Gujarati, Hindi)',
    ],
  },
};
