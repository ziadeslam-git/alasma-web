import { downloadBlob } from '@/shared/lib/api/admin';

export type CsvCell = number | string;

const CSV_MIME = 'text/csv;charset=utf-8';
// Excel reads an Arabic CSV as UTF-8 only when it starts with a byte order mark.
const BOM = String.fromCharCode(0xfeff);
const LINE_END = '\r\n';
// A cell that starts like this is run as a formula by a spreadsheet: customer names are typed by strangers.
const FORMULA_START = /^[=+\-@\t\r]/;
const PAGE_SIZE = 100;

function escapeCell(cell: CsvCell): string {
  const text = String(cell);
  const safe = typeof cell === 'string' && FORMULA_START.test(text) ? `'${text}` : text;

  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function toCsv(rows: readonly (readonly CsvCell[])[]): string {
  return BOM + rows.map((row) => row.map(escapeCell).join(',')).join(LINE_END);
}

export function downloadCsv(rows: readonly (readonly CsvCell[])[], name: string): void {
  const day = new Date().toISOString().slice(0, 10);

  downloadBlob(new Blob([toCsv(rows)], { type: CSV_MIME }), `${name}-${day}.csv`);
}

// Every row that matches, not only the page on screen: one request per 100 rows.
export async function fetchAllRows<T>(
  fetchPage: (page: number, pageSize: number) => Promise<{ items: T[]; totalPages?: number }>,
): Promise<T[]> {
  const rows: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await fetchPage(page, PAGE_SIZE);

    rows.push(...result.items);
    totalPages = result.totalPages ?? 1;
    page += 1;
  } while (page <= totalPages);

  return rows;
}
