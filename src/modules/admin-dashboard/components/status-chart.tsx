'use client';

import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';

import { getOrdersByStatus, type StatusCount } from '../api/dashboard-api';
import { useCard } from '../hooks/use-card';
import type { DashboardRange } from '../lib/range';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;
const statusLabels: Record<string, string> = messages.admin.status.order;
const FULL_BAR = 100;

// One bar per status, in the order the API sends them (the seven statuses). The bar is as long as the status count is
// to the highest count: drawing only. The number next to the bar is the API's count, and it is the text a screen
// reader gets, so the bars need no extra table.
function StatusBars({ rows }: { rows: readonly StatusCount[] }) {
  const top = Math.max(0, ...rows.map((row) => row.count));

  return (
    <ul aria-label={copy.statusChartLabel} className={styles.bars}>
      {rows.map((row) => (
        <li key={row.status} className={styles.barRow}>
          <span className={styles.barLabel}>{statusLabels[row.status] ?? row.status}</span>
          <span aria-hidden="true" className={styles.barTrack}>
            <span
              className={styles.barFill}
              style={{ inlineSize: `${top === 0 ? 0 : (row.count / top) * FULL_BAR}%` }}
            />
          </span>
          <span className={styles.barCount}>{formatNumber(row.count)}</span>
        </li>
      ))}
    </ul>
  );
}

export type StatusChartProps = { range: DashboardRange; refreshKey: number };

export function StatusChart({ range, refreshKey }: StatusChartProps) {
  const card = useCard(() => getOrdersByStatus(range), `${range}:${refreshKey}`);

  return (
    <section aria-label={copy.statusTitle} className={styles.pan}>
      <h2 className={styles.panTitle}>{copy.statusTitle}</h2>
      <p className={styles.sub}>{copy.statusSubtitle}</p>
      <CardState
        error={card.error}
        hasData={card.data !== null}
        isLoading={card.isLoading}
        onRetry={card.retry}
      >
        {card.data ? <StatusBars rows={card.data} /> : null}
      </CardState>
    </section>
  );
}
