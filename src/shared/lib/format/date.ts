import messages from '@/i18n/messages/ar.json';

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
});

function partsOf(value: string | number | Date) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return undefined;
  return Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
}

export function formatDate(value: string | number | Date): string {
  const parts = partsOf(value);
  if (!parts) return '—';
  const month = messages.dateFormat.months[Number(parts.month) - 1];
  return month ? `${parts.day} ${month} ${parts.year}` : '—';
}

// The date badge of an event card: "05" over the month name.
export function formatDayMonth(value: string): { day: string; month: string } | undefined {
  const parts = partsOf(value);
  const month = parts && messages.dateFormat.months[Number(parts.month) - 1];
  return parts && month ? { day: String(parts.day).padStart(2, '0'), month } : undefined;
}

export function formatWeekdayDate(value: string): string {
  const parts = partsOf(value);
  if (!parts) return '—';
  const weekday = new Date(
    Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)),
  ).getUTCDay();
  // The frame writes no year; another year still shows it, so an old event is not read as a coming one.
  const date =
    parts.year === partsOf(new Date())?.year
      ? `${parts.day} ${messages.dateFormat.months[Number(parts.month) - 1]}`
      : formatDate(value);
  return `${messages.dateFormat.weekdays[weekday]}${messages.dateFormat.separator}${date}`;
}

export function formatTime(value: string): string {
  const parts = partsOf(value);
  if (!parts) return '—';
  const hour = Number(parts.hour);
  const period = hour < 12 ? messages.dateFormat.morning : messages.dateFormat.evening;
  return `${hour % 12 || 12}:${parts.minute} ${period}`;
}

export function formatDateTime(value: string | number | Date): string {
  const parts = partsOf(value);
  if (!parts) return '—';
  const hour = Number(parts.hour);
  return `${formatDate(value)}${messages.dateFormat.separator}${hour % 12 || 12}:${parts.minute} ${hour < 12 ? messages.dateFormat.am : messages.dateFormat.pm}`;
}
