'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatDateTime } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';

import { getDashboardSummary } from '../api/dashboard-api';
import { useCard } from '../hooks/use-card';
import { parseRange, RANGE_PARAM, type DashboardRange } from '../lib/range';
import { ActionCards } from './action-cards';
import { BalancePanel } from './balance-panel';
import styles from './dashboard.module.css';
import { GoalCard } from './goal-card';
import { KpiGrid } from './kpi-grid';
import { LowStock } from './low-stock';
import { RecentOrders } from './recent-orders';
import { RevenuesPanel } from './revenues-panel';
import { StatusChart } from './status-chart';
import { TopBooks } from './top-books';

const copy = messages.admin.dashboard;

// The owner's dashboard, laid out like design/Admin.dc.html: greeting, then balance / tiles / revenues, then the
// narrow column (low stock) beside the recent orders. The action cards, the status bars and the best sellers are not in
// the frame; they sit under it. Every card loads and fails on its own, the range is in the URL, and the data changes
// only when the owner presses refresh or changes the range (no polling).
export function DashboardView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const range = parseRange(params.get(RANGE_PARAM));
  const [refreshKey, setRefreshKey] = useState(0);
  const summary = useCard(getDashboardSummary, String(refreshKey));

  const changeRange = (next: DashboardRange) => {
    router.replace(`${pathname}?${RANGE_PARAM}=${next}`, { scroll: false });
  };

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.controls}>
          <Button
            disabled={summary.isLoading}
            onClick={() => setRefreshKey((count) => count + 1)}
            size="sm"
            variant="outline"
          >
            {summary.isLoading ? copy.refreshing : copy.refresh}
          </Button>
          {summary.data ? (
            <p aria-live="polite" className={styles.updated}>
              {copy.lastUpdated.replace('{time}', formatDateTime(summary.data.generatedAt))}
            </p>
          ) : null}
        </div>
      </header>

      <div className={styles.g1}>
        <BalancePanel state={summary} />
        <KpiGrid state={summary} />
        <RevenuesPanel onRangeChange={changeRange} range={range} refreshKey={refreshKey} />
      </div>
      <div className={styles.g2}>
        <div className={styles.stack}>
          <GoalCard state={summary} />
          <LowStock refreshKey={refreshKey} />
        </div>
        <RecentOrders refreshKey={refreshKey} />
      </div>
      <div className={styles.g3}>
        <ActionCards state={summary} />
        <StatusChart range={range} refreshKey={refreshKey} />
      </div>
      <TopBooks range={range} refreshKey={refreshKey} />
    </>
  );
}
