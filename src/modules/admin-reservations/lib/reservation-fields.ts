export const MAX_QUANTITY = 1000;
export const MAX_DURATION_DAYS = 365;

export function isQuantity(count: number): boolean {
  return Number.isInteger(count) && count >= 1 && count <= MAX_QUANTITY;
}

// An empty duration means "the store setting applies"; null is a value that is not 1..365.
export function parseDuration(text: string): number | null | undefined {
  const value = text.trim();

  if (!value) return undefined;

  const days = Number(value);

  return Number.isInteger(days) && days >= 1 && days <= MAX_DURATION_DAYS ? days : null;
}
