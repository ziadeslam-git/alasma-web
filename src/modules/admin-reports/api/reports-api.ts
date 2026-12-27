import { getAdminApiClient, getAdminDownloadApiClient } from '@/modules/auth';
import { filenameFromContentDisposition } from '@/shared/lib/api/admin';

import { hasGroupBy, hasRange, type ReportKey, type ReportQuery } from '../lib/reports';

// The JSON body of every report is a plain object with the period, the rows and the totals. openapi.json describes the
// 200 of these endpoints as a bare string (csv and html share the operation), so the shapes below follow the backend
// DTOs (SalesReportDto, InventoryReportDto, OrdersReportDto, CouponsReportDto, PackageRequestsReportDto).
export type ReportCell = boolean | number | string;
export type ReportRow = Record<string, ReportCell>;
export type StatusCount = { count: number; status: string };
export type ReportTotals = Record<string, ReportCell | StatusCount[]>;

export type ReportData = {
  from?: string;
  generatedAtCairo: string;
  groupBy?: string;
  rows: ReportRow[];
  to?: string;
  totals: ReportTotals;
};

export type ReportFormat = 'csv' | 'html' | 'json';

export type CsvFile = { blob: Blob; fileName: string };

const PATHS: Record<ReportKey, string> = {
  coupons: '/api/v1/admin/reports/coupons',
  inventory: '/api/v1/admin/reports/inventory',
  orders: '/api/v1/admin/reports/orders',
  'package-requests': '/api/v1/admin/reports/package-requests',
  sales: '/api/v1/admin/reports/sales',
};

type ReportPath = '/api/v1/admin/reports/sales';

// One query for every report: the inventory report takes only the format, the others a period, and sales / orders a
// grouping. A value the report does not use is never sent.
function queryOf(query: ReportQuery, format: ReportFormat) {
  return {
    format,
    from: hasRange(query.report) ? query.from : undefined,
    groupBy: hasGroupBy(query.report) ? query.groupBy : undefined,
    to: hasRange(query.report) ? query.to : undefined,
  };
}

function pathOf(report: ReportKey): ReportPath {
  // The five operations share the same query names; only the path differs, so the typed client is told one of them.
  return PATHS[report] as ReportPath;
}

// GET .../reports/{report}?format=json (Reports.View + the Reports.Dashboard flag).
export async function getReport(query: ReportQuery): Promise<ReportData> {
  const result = await getAdminApiClient().GET(pathOf(query.report), {
    cache: 'no-store',
    params: { query: queryOf(query, 'json') },
    parseAs: 'text',
  });

  if (!result.data) throw new Error('Missing report');

  return JSON.parse(result.data) as ReportData;
}

// GET ...?format=csv: the file as the API wrote it (UTF-8 with BOM). Its name comes from Content-Disposition.
export async function getReportCsv(query: ReportQuery, fallbackName: string): Promise<CsvFile> {
  const result = await getAdminDownloadApiClient().GET(pathOf(query.report), {
    cache: 'no-store',
    params: { query: queryOf(query, 'csv') },
    parseAs: 'blob',
  });

  if (!result.data) throw new Error('Missing report file');

  const header = result.response.headers.get('content-disposition');

  return { blob: result.data, fileName: filenameFromContentDisposition(header) ?? fallbackName };
}

// GET ...?format=html: the printable A4 right-to-left page, shown in a tab by openProtectedDocument.
export async function getReportHtml(query: ReportQuery): Promise<string> {
  const result = await getAdminDownloadApiClient().GET(pathOf(query.report), {
    cache: 'no-store',
    params: { query: queryOf(query, 'html') },
    parseAs: 'text',
  });

  if (!result.data) throw new Error('Missing report page');

  return result.data;
}
