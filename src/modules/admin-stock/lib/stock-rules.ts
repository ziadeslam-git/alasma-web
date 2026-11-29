import type { StockAdjustmentType } from '../api/admin-stock-api';

export const STOCK_ADJUSTMENT_TYPES: readonly StockAdjustmentType[] = [
  'Purchase',
  'Adjustment',
  'Return',
];
// The backend limit for one adjustment (|quantityDelta|) and for the reason after trim.
export const MAX_ADJUSTMENT = 1_000_000;
export const MAX_REASON = 500;
// A decrease of more than this asks again: a typo guard (task 16, decision 5).
export const LARGE_DECREASE = 50;

export type StockDirection = 'decrease' | 'increase';

// Only an Adjustment may remove stock; Purchase and Return always add (the API answers stock_delta_sign otherwise).
export function canDecrease(type: StockAdjustmentType): boolean {
  return type === 'Adjustment';
}

export function directionOf(type: StockAdjustmentType, direction: StockDirection): StockDirection {
  return canDecrease(type) ? direction : 'increase';
}

// The text the user typed -> a whole number from 1 to 1,000,000, or null.
export function parseQuantity(text: string): number | null {
  const trimmed = text.trim();

  if (!/^\d+$/.test(trimmed)) return null;

  const value = Number(trimmed);

  return value >= 1 && value <= MAX_ADJUSTMENT ? value : null;
}

// The signed `quantityDelta` of the request: the typed quantity, negative only for an Adjustment that decreases.
export function toQuantityDelta(
  type: StockAdjustmentType,
  direction: StockDirection,
  quantity: number,
): number {
  return directionOf(type, direction) === 'decrease' ? -quantity : quantity;
}

export function isLargeDecrease(quantityDelta: number): boolean {
  return quantityDelta < 0 && -quantityDelta > LARGE_DECREASE;
}
