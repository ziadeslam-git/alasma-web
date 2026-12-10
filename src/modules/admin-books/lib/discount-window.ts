const CAIRO_TIME_ZONE = 'Africa/Cairo';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export type DiscountWindow = { endsAt: string; startsAt: string };

export const EMPTY_WINDOW: DiscountWindow = { endsAt: '', startsAt: '' };

function cairoParts(date: Date): Record<string, number> {
  const parts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: '2-digit',
    second: '2-digit',
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
  }).formatToParts(date);

  return Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
}

// The calendar day of an instant in Cairo (yyyy-mm-dd); '' for nothing. The browser's own zone must not move the day.
export function toCairoDay(instant: string | null | undefined): string {
  if (!instant) return '';

  const date = new Date(instant);

  if (Number.isNaN(date.getTime())) return '';

  const p = cairoParts(date);

  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

// The instant (ISO, UTC) of a Cairo wall clock time. Egypt changes its offset in summer, so the offset is read for that
// very moment instead of being fixed.
function cairoWallToInstant(day: string, hour: number, minute: number, second: number): string {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  const wall = Date.UTC(year, month - 1, date, hour, minute, second);
  let guess = wall;

  for (let round = 0; round < 2; round += 1) {
    const p = cairoParts(new Date(guess));
    const shown = Date.UTC(p.year ?? 0, (p.month ?? 1) - 1, p.day, p.hour, p.minute, p.second);

    guess -= shown - wall;
  }

  return new Date(guess).toISOString();
}

// A day alone starts at 00:00 Cairo (`startsAt`) or ends at 23:59:59 Cairo (`endsAt`), as the coupon dates do.
export function startOfCairoDay(day: string): string | null {
  return DATE_PATTERN.test(day) ? cairoWallToInstant(day, 0, 0, 0) : null;
}

export function endOfCairoDay(day: string): string | null {
  return DATE_PATTERN.test(day) ? cairoWallToInstant(day, 23, 59, 59) : null;
}

export function windowToBody(window: DiscountWindow): {
  discountEndsAt: string | null;
  discountStartsAt: string | null;
} {
  return {
    discountEndsAt: endOfCairoDay(window.endsAt),
    discountStartsAt: startOfCairoDay(window.startsAt),
  };
}

export function windowFromBook(book: {
  discountEndsAt?: string | null;
  discountStartsAt?: string | null;
}): DiscountWindow {
  return { endsAt: toCairoDay(book.discountEndsAt), startsAt: toCairoDay(book.discountStartsAt) };
}

export function isWindowInvalid(window: DiscountWindow): boolean {
  return window.startsAt !== '' && window.endsAt !== '' && window.endsAt < window.startsAt;
}

export function isWindowChanged(a: DiscountWindow, b: DiscountWindow): boolean {
  return a.startsAt !== b.startsAt || a.endsAt !== b.endsAt;
}
