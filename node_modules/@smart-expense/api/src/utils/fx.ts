const USD_PER_UNIT: Record<string, number> = { INR: 1 / 83.5, USD: 1, EUR: 1.08, GBP: 1.27 };
export function convertCurrency(amount: number, from: string, to: string): number {
  if (!USD_PER_UNIT[from] || !USD_PER_UNIT[to]) throw new Error('Unsupported currency');
  return Number((amount * USD_PER_UNIT[from] / USD_PER_UNIT[to]).toFixed(2));
}
