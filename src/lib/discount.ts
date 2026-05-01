// Volume discount: from 3 items 20%, +5% per each additional 3 items, capped at 35%.
export const MAX_DISCOUNT_PERCENT = 35;

export function volumeDiscountPercent(itemCount: number): number {
  if (itemCount < 3) return 0;
  const tiers = Math.floor(itemCount / 3); // 3 -> 1, 6 -> 2, 9 -> 3
  const percent = 20 + (tiers - 1) * 5;
  return Math.min(percent, MAX_DISCOUNT_PERCENT);
}

export function applyPercent(amountCents: number, percent: number): number {
  if (percent <= 0) return 0;
  return Math.round((amountCents * percent) / 100);
}
