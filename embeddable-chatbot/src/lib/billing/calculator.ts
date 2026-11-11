export interface QueryUsageMetrics {
  inputTokens: number;
  outputTokens: number;
  vectorSearches: number;
}

export const PRICING_RATES = {
  QUERY_BASE_USD: 0.001, // $0.001 base fee per query
  INPUT_TOKEN_RATE_USD: 0.0005 / 1000, // $0.50 per 1M tokens
  OUTPUT_TOKEN_RATE_USD: 0.0015 / 1000, // $1.50 per 1M tokens
  VECTOR_SEARCH_USD: 0.0002, // $0.0002 per vector lookup
};

export function calculateQueryCostUSD(metrics: QueryUsageMetrics): number {
  const base = PRICING_RATES.QUERY_BASE_USD;
  const inputCost = (metrics.inputTokens || 0) * PRICING_RATES.INPUT_TOKEN_RATE_USD;
  const outputCost = (metrics.outputTokens || 0) * PRICING_RATES.OUTPUT_TOKEN_RATE_USD;
  const searchCost = (metrics.vectorSearches || 0) * PRICING_RATES.VECTOR_SEARCH_USD;

  const total = base + inputCost + outputCost + searchCost;
  // Round to 5 decimal places (e.g. 0.00124)
  return Math.round(total * 100000) / 100000;
}

export function formatUSD(amount: number): string {
  if (amount < 0.01 && amount > 0) {
    return `$${amount.toFixed(4)}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

