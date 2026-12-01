// The ranges the backend accepts (sales-chart, top-books, orders-by-status). The range lives in the URL (?range=).
export const DASHBOARD_RANGES = ['7d', '30d', '90d', '12m'] as const;

export type DashboardRange = (typeof DASHBOARD_RANGES)[number];

export const DEFAULT_RANGE: DashboardRange = '30d';

export const RANGE_PARAM = 'range';

// An unknown or missing value falls back to the default instead of reaching the API.
export function parseRange(value: string | null | undefined): DashboardRange {
  return DASHBOARD_RANGES.find((range) => range === value) ?? DEFAULT_RANGE;
}
