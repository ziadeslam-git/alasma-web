'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { Icon, type IconName } from '@/shared/ui/icon';

import type { DashboardSummary } from '../api/dashboard-api';
import type { CardLoad } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;

type KpiProps = {
  icon: IconName;
  isAccent?: boolean;
  label: string;
  note: string;
  value: string;
};

function Kpi({ icon, isAccent = false, label, note, value }: KpiProps) {
  return (
    <div className={isAccent ? `${styles.kp} ${styles.kpAccent}` : styles.kp}>
      <div className={styles.kpHead}>
        <span>{label}</span>
        <span className={styles.kpIcon}>
          <Icon name={icon} size="sm" />
        </span>
      </div>
      <div className={styles.big}>{value}</div>
      <div className={styles.kpFoot}>
        <small className={styles.kpNote}>{note}</small>
      </div>
    </div>
  );
}

// The four tiles of the frame, straight from the summary: sales and orders are today's, books sold and new customers
// are this month's (that is what the API counts).
export function KpiGrid({ state }: { state: CardLoad<DashboardSummary> }) {
  const { data } = state;

  return (
    <section aria-label={copy.periods.today} className={`${styles.pan} ${styles.kpisPan}`}>
      <CardState
        error={state.error}
        hasData={data !== null}
        isLoading={state.isLoading}
        onRetry={state.retry}
      >
        {data ? (
          <div className={styles.kpis}>
            <Kpi
              icon="wallet"
              isAccent
              label={copy.kpis.sales}
              note={copy.periods.today}
              value={formatMoney(data.today.revenueRealized)}
            />
            <Kpi
              icon="package"
              label={copy.kpis.orders}
              note={copy.periods.today}
              value={formatNumber(data.today.orders)}
            />
            <Kpi
              icon="book"
              label={copy.kpis.books}
              note={copy.periods.month}
              value={formatNumber(data.booksSold ?? 0)}
            />
            <Kpi
              icon="users"
              label={copy.kpis.customers}
              note={copy.periods.month}
              value={formatNumber(data.newCustomers ?? 0)}
            />
          </div>
        ) : null}
      </CardState>
    </section>
  );
}
