export const REPORT_KEYS = ['sales', 'inventory', 'orders', 'coupons', 'package-requests'] as const;

export type ReportKey = (typeof REPORT_KEYS)[number];

export const DEFAULT_REPORT: ReportKey = 'sales';
export const MAX_DAYS = 366;
export const DEFAULT_DAYS = 30;

// The groupBy values the API accepts: sales by day, month, book or category; orders by status, zone or payment method.
export const GROUP_BY_OPTIONS = {
  orders: ['status', 'zone', 'paymentMethod'],
  sales: ['day', 'month', 'book', 'category'],
} as const;

export type GroupByReport = keyof typeof GROUP_BY_OPTIONS;

const DEFAULT_GROUP_BY: Record<GroupByReport, string> = { orders: 'status', sales: 'day' };
const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type RangeProblem = 'order' | 'required' | 'tooLong';

export type ReportQuery = {
  from: string;
  groupBy: string;
  report: ReportKey;
  to: string;
};

export function isReportKey(value: string | null): value is ReportKey {
  return REPORT_KEYS.some((key) => key === value);
}

export function hasRange(report: ReportKey): boolean {
  return report !== 'inventory';
}

export function hasGroupBy(report: ReportKey): report is GroupByReport {
  return report === 'sales' || report === 'orders';
}

// The Cairo calendar day of an instant, as yyyy-MM-dd (the API's own date format).
export function cairoDay(instant: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Africa/Cairo',
    year: 'numeric',
  }).format(instant);
}

function toUtcDay(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

export function addDays(iso: string, days: number): string {
  return new Date(toUtcDay(iso) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

// Both ends count, like the API does: 2026-12-01 to 2026-12-01 is one day.
export function daysInclusive(from: string, to: string): number {
  return Math.round((toUtcDay(to) - toUtcDay(from)) / MS_PER_DAY) + 1;
}

// The same three rules the API enforces, so a bad period is explained before any request is sent.
export function rangeProblem(from: string, to: string): RangeProblem | null {
  if (!ISO_DATE.test(from) || !ISO_DATE.test(to)) return 'required';
  if (toUtcDay(from) > toUtcDay(to)) return 'order';
  if (daysInclusive(from, to) > MAX_DAYS) return 'tooLong';

  return null;
}

// URL -> query. A missing or unknown value falls back to the default: the last 30 Cairo days, grouped by day / status.
export function parseReportQuery(params: URLSearchParams, now: Date = new Date()): ReportQuery {
  const rawReport = params.get('report');
  const report = isReportKey(rawReport) ? rawReport : DEFAULT_REPORT;
  const today = cairoDay(now);
  const rawGroup = params.get('groupBy');
  const allowed: readonly string[] = hasGroupBy(report) ? GROUP_BY_OPTIONS[report] : [];
  const fallbackGroup = hasGroupBy(report) ? DEFAULT_GROUP_BY[report] : '';

  return {
    from: params.get('from') ?? addDays(today, 1 - DEFAULT_DAYS),
    groupBy: rawGroup && allowed.includes(rawGroup) ? rawGroup : fallbackGroup,
    report,
    to: params.get('to') ?? today,
  };
}

export function toSearch(query: ReportQuery): string {
  const params = new URLSearchParams({ report: query.report });

  if (hasRange(query.report)) {
    params.set('from', query.from);
    params.set('to', query.to);
  }

  if (hasGroupBy(query.report)) params.set('groupBy', query.groupBy);

  return params.toString();
}
