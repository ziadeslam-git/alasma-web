'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';

import { getSalesChart, type SalesPoint } from '../api/dashboard-api';
import { useCard } from '../hooks/use-card';
import { DASHBOARD_RANGES, type DashboardRange } from '../lib/range';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;
const FULL_BAR = 100;
const DENSE_FROM = 13;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;
const ISO_MONTH = /^(\d{4})-(\d{2})$/;
const DATE_LOCALE = 'ar-EG';
const monthName = new Intl.DateTimeFormat(DATE_LOCALE, { month: 'long', timeZone: 'UTC' });

// A bucket is a day ("2026-12-01") or a month ("2026-12"): a day is shown as a date, anything else as the API sent it.
function bucketLabel(bucket: string): string {
  const month = ISO_MONTH.exec(bucket);

  if (month) return monthName.format(new Date(Date.UTC(Number(month[1]), Number(month[2]) - 1, 1)));

  return ISO_DAY.test(bucket) ? formatDate(bucket) : bucket;
}

// Drawing only: each bar is as tall as its bucket is to the highest bucket. The axis shows the highest bucket and zero
// exactly as the API sent them; nothing on the page is computed or summed.
function Bars({ range, series }: { range: DashboardRange; series: readonly SalesPoint[] }) {
  const top = Math.max(0, ...series.map((point) => point.revenueRealized));
  const isDense = series.length >= DENSE_FROM;
  const columns = { gridTemplateColumns: `56px repeat(${series.length}, minmax(0, 1fr))` };
  const label = copy.salesChartLabel.replace('{range}', copy.ranges[range]);

  return (
    <div className={styles.chart}>
      <div className={styles.chartHead}>
        <b>{copy.revenues.chartTitle}</b>
        <span className={styles.legend}>
          <i className={styles.legendDot} />
          {copy.revenues.legend}
        </span>
      </div>
      <div
        aria-label={label}
        className={isDense ? `${styles.barsGrid} ${styles.barsDense}` : styles.barsGrid}
        role="img"
        style={columns}
      >
        <div className={styles.y}>
          <span>{formatMoney(top)}</span>
          <span>{formatMoney(0)}</span>
        </div>
        {series.map((point) => (
          <div
            key={point.bucket}
            className={styles.bar}
            title={`${bucketLabel(point.bucket)}: ${formatMoney(point.revenueRealized)}`}
          >
            <i
              className={styles.barA}
              style={{ blockSize: `${top === 0 ? 0 : (point.revenueRealized / top) * FULL_BAR}%` }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className={styles.mo} style={columns}>
        <span />
        {series.map((point, index) => (
          <span key={point.bucket}>
            {!isDense || index === 0 || index === series.length - 1
              ? bucketLabel(point.bucket)
              : ''}
          </span>
        ))}
      </div>
      <table className={styles.srOnly}>
        <caption>{copy.salesTableLabel}</caption>
        <thead>
          <tr>
            <th scope="col">{copy.columns.bucket}</th>
            <th scope="col">{copy.columns.orders}</th>
            <th scope="col">{copy.columns.revenueRealized}</th>
          </tr>
        </thead>
        <tbody>
          {series.map((point) => (
            <tr key={point.bucket}>
              <th scope="row">{bucketLabel(point.bucket)}</th>
              <td>{formatNumber(point.orders)}</td>
              <td>{formatMoney(point.revenueRealized)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type RevenuesPanelProps = {
  onRangeChange: (range: DashboardRange) => void;
  range: DashboardRange;
  refreshKey: number;
};

// "الإيرادات" of the frame. The frame draws profit and cost; the API has the realized revenue only, so one series.
export function RevenuesPanel({ onRangeChange, range, refreshKey }: RevenuesPanelProps) {
  const card = useCard(() => getSalesChart(range), `${range}:${refreshKey}`);

  return (
    <section aria-label={copy.revenues.title} className={styles.pan}>
      <h2 className={styles.panH2}>{copy.revenues.title}</h2>
      <p className={styles.sub}>{copy.revenues.subtitle}</p>
      <div aria-label={copy.rangeLabel} className={styles.ranges} role="group">
        {DASHBOARD_RANGES.map((option) => (
          <Button
            key={option}
            aria-pressed={option === range}
            onClick={() => onRangeChange(option)}
            size="sm"
            variant={option === range ? 'soft' : 'outline'}
          >
            {copy.ranges[option]}
          </Button>
        ))}
      </div>
      <CardState
        error={card.error}
        hasData={card.data !== null}
        isLoading={card.isLoading}
        onRetry={card.retry}
      >
        {card.data && card.data.length > 0 ? (
          <Bars range={range} series={card.data} />
        ) : (
          <p className={styles.muted}>{copy.salesEmpty}</p>
        )}
      </CardState>
    </section>
  );
}
