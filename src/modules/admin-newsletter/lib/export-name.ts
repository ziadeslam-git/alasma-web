const CAIRO_DAY = new Intl.DateTimeFormat('en-CA', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Africa/Cairo',
  year: 'numeric',
});

// A file name, not interface text: the name the API gives its file, subscribers-YYYY-MM-DD.csv.
const EXPORT_PREFIX = 'subscribers';

// Used only when the Content-Disposition header is missing.
export function fallbackExportName(now: Date = new Date()): string {
  return `${EXPORT_PREFIX}-${CAIRO_DAY.format(now)}.csv`;
}
