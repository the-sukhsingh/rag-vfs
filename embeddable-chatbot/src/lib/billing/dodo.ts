import DodoPayments from 'dodopayments';

export interface CreditPack {
  amountUSD: 10 | 25 | 50 | 100;
  productId: string;
  label: string;
}

export const CREDIT_PACKS: Readonly<Record<number, CreditPack>> = {
  10: {
    amountUSD: 10,
    productId: process.env.DODO_PRODUCT_10 || 'pdt_0NsruKGzWsCcd6fgkTTyF',
    label: '$10 Credits',
  },
  25: {
    amountUSD: 25,
    productId: process.env.DODO_PRODUCT_25 || 'pdt_0NsruKI7mjXj2inoxIqqz',
    label: '$25 Credits',
  },
  50: {
    amountUSD: 50,
    productId: process.env.DODO_PRODUCT_50 || 'pdt_0NsruKJfjKnszUeR370LQ',
    label: '$50 Credits',
  },
  100: {
    amountUSD: 100,
    productId: process.env.DODO_PRODUCT_100 || 'pdt_0NsruKLEQuVbBXbmigz1u',
    label: '$100 Credits',
  },
};

export function getDodoClient(): DodoPayments {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY;
  if (!bearerToken) {
    throw new Error('DODO_PAYMENTS_API_KEY is not configured.');
  }
  return new DodoPayments({
    bearerToken,
    webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
    environment: process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' ? 'live_mode' : 'test_mode',
  });
}
