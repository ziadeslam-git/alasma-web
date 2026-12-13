import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';

const fields = messages.admin.bookRequestsPage.fields;
const values = messages.admin.bookRequestsPage.values;

export type ChangeRow = { current: string | null; key: string; label: string; value: string };

// Never shown: concurrency tokens and the uploaded file (the cover is shown as an image).
const SKIPPED = new Set(['rowVersion', 'cover', 'coverImagePublicId']);
const MONEY = new Set(['price']);
const DATES = new Set(['discountStartsAt', 'discountEndsAt']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// A related list (authors, categories) comes as ids in a request and as objects with a name in the book.
function listText(items: unknown[]): string {
  return items
    .map((item) => {
      if (isRecord(item)) return String(item.name ?? item.id ?? '');
      return String(item);
    })
    .join(values.separator);
}

export function formatChangeValue(key: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return values.empty;
  if (typeof value === 'boolean') return value ? values.yes : values.no;
  if (Array.isArray(value)) return value.length === 0 ? values.empty : listText(value);
  if (typeof value === 'number') {
    if (MONEY.has(key)) return formatMoney(value);
    return formatNumber(value);
  }
  if (typeof value === 'string' && DATES.has(key)) return formatDate(value);
  if (typeof value === 'string') {
    const known = (values.enum as Record<string, string>)[value];

    return known ?? value;
  }

  return values.empty;
}

// The stored body of a request, row by row, beside the book's value now when the book has that field. Unknown keys still
// show (with the key as the label) so nothing the staff member sent is hidden from the owner.
export function buildChangeRows(changes: unknown, book: unknown): ChangeRow[] {
  if (!isRecord(changes)) return [];

  const current = isRecord(book) ? book : null;
  const labels = fields as Record<string, string>;

  return Object.entries(changes)
    .filter(([key]) => !SKIPPED.has(key))
    .map(([key, value]) => ({
      current: current && key in current ? formatChangeValue(key, current[key]) : null,
      key,
      label: labels[key] ?? key,
      value: formatChangeValue(key, value),
    }));
}
