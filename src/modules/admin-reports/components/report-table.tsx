'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';

import type { ReportCell, ReportData, ReportRow, StatusCount } from '../api/reports-api';
import { COLUMNS, type CellKind } from '../lib/columns';
import type { ReportKey } from '../lib/reports';
import styles from './reports.module.css';

const copy = messages.admin.reportsPage;
const orderStatusLabels: Record<string, string> = messages.admin.status.order;
const requestStatusLabels: Record<string, string> = messages.admin.status.request;
const paymentLabels: Record<string, string> = copy.paymentMethods;
const columnLabels: Record<string, Record<string, string>> = copy.columns;

type Context = { groupBy: string; report: ReportKey };

// The text of one cell: the API's number or text, only formatted (money, number, yes/no, Arabic label of a status).
function show(
  kind: CellKind,
  value: ReportCell | StatusCount[] | undefined,
  key: string,
  ctx: Context,
) {
  if (value === undefined || Array.isArray(value)) return '';
  if (kind === 'money') return formatMoney(Number(value));
  if (kind === 'number') return formatNumber(Number(value));
  if (kind === 'bool') return value ? copy.yes : copy.no;
  if (kind === 'status') return requestStatusLabels[String(value)] ?? String(value);
  if (ctx.report === 'orders' && key === 'key') {
    if (ctx.groupBy === 'status') return orderStatusLabels[String(value)] ?? String(value);
    if (ctx.groupBy === 'paymentMethod') return paymentLabels[String(value)] ?? String(value);
  }

  return String(value);
}

function Rows({ ctx, rows }: { ctx: Context; rows: readonly ReportRow[] }) {
  const columns = COLUMNS[ctx.report];

  return (
    <tbody>
      {rows.map((row, index) => (
        <tr key={`${index}-${String(row[columns[0]?.key ?? ''] ?? '')}`}>
          {columns.map((column) => (
            <td key={column.key} data-kind={column.kind}>
              {show(column.kind, row[column.key], column.key, ctx)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

function Totals({ ctx, data }: { ctx: Context; data: ReportData }) {
  const columns = COLUMNS[ctx.report];

  return (
    <tfoot>
      <tr>
        {columns.map((column, index) => {
          const total = column.totalKey ? data.totals[column.totalKey] : undefined;
          const text = show(column.totalKind ?? column.kind, total, column.key, ctx);

          return (
            <td key={column.key} data-kind={column.kind}>
              {index === 0 ? <b className={styles.totalLabel}>{copy.totals}</b> : null}
              {text}
            </td>
          );
        })}
      </tr>
    </tfoot>
  );
}

function StatusCounts({ counts }: { counts: readonly StatusCount[] }) {
  return (
    <ul aria-label={copy.byStatus} className={styles.counts}>
      {counts.map((item) => (
        <li key={item.status} className={styles.count}>
          <span>{requestStatusLabels[item.status] ?? item.status}</span>
          <b>{formatNumber(item.count)}</b>
        </li>
      ))}
    </ul>
  );
}

export type ReportTableProps = { data: ReportData; groupBy: string; report: ReportKey };

// The rows and the totals exactly as the API sent them. Nothing here adds up: the totals row prints `totals`.
export function ReportTable({ data, groupBy, report }: ReportTableProps) {
  const ctx = { groupBy, report };
  const headers = columnLabels[report] ?? {};
  const byStatus = data.totals.byStatus;

  return (
    <>
      <div aria-label={copy.resultLabel} className={styles.tableScroll} role="region" tabIndex={0}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>{copy.reports[report]}</caption>
          <thead>
            <tr>
              {COLUMNS[report].map((column) => (
                <th key={column.key} scope="col">
                  {headers[column.key]}
                </th>
              ))}
            </tr>
          </thead>
          <Rows ctx={ctx} rows={data.rows} />
          <Totals ctx={ctx} data={data} />
        </table>
      </div>
      {Array.isArray(byStatus) ? <StatusCounts counts={byStatus} /> : null}
    </>
  );
}
