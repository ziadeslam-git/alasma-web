const MS_PER_HOUR = 3_600_000;

export const EXPIRING_WITHIN_HOURS = 6;

// Whole hours until the order expires, rounded up like the frame's "بقي 46 ساعة". null: the order has no deadline.
// A value of 0 or less means the time is over.
export function hoursLeft(expiresAt: string | null, now: number): number | null {
  if (!expiresAt) return null;

  const time = Date.parse(expiresAt);

  if (Number.isNaN(time)) return null;

  return Math.ceil((time - now) / MS_PER_HOUR);
}

// The "تنتهي خلال 6 ساعات" card: counted from the rows that were loaded, because the API has no such filter.
export function countExpiring(expiries: readonly (string | null)[], now: number): number {
  return expiries.filter((expiresAt) => {
    const hours = hoursLeft(expiresAt, now);

    return hours !== null && hours <= EXPIRING_WITHIN_HOURS;
  }).length;
}
