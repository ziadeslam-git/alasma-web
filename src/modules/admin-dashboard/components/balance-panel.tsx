'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { hasPermission, isBuiltAdminRoute } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatMoney } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import type { DashboardSummary } from '../api/dashboard-api';
import type { CardLoad } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';
import { InfoTip } from './info-tip';

const copy = messages.admin.dashboard;
const NEW_BOOK_PATH = `${routes.admin}/books/new`;

// "إجمالي المبيعات" of the frame: this month's realized revenue as the API sent it, and the expected revenue under it.
// The frame's currency picker, "% vs last month", "new order" button and payment-methods box have no backend: see the
// report (Frame vs API gaps).
export function BalancePanel({ state }: { state: CardLoad<DashboardSummary> }) {
  const { user } = useAuth();
  const { data } = state;
  const canAddBook =
    hasPermission(user?.permissions ?? [], ADMIN_PERMISSIONS.booksEdit) &&
    isBuiltAdminRoute(`${routes.admin}/books`);

  return (
    <section aria-label={copy.balance.title} className={styles.pan}>
      <CardState
        error={state.error}
        hasData={data !== null}
        isLoading={state.isLoading}
        onRetry={state.retry}
      >
        {data ? (
          <>
            <div className={styles.balanceHead}>
              <span className={styles.balanceTitle}>{copy.balance.title}</span>
              <InfoTip metric="revenueRealized" />
            </div>
            <div className={styles.bigLg}>{formatMoney(data.month.revenueRealized)}</div>
            <p className={styles.caption}>{copy.balance.caption}</p>
            <div className={styles.expected}>
              <span className={styles.expectedLabel}>
                {copy.metrics.revenueExpected}
                <InfoTip metric="revenueExpected" />
              </span>
              <b>{formatMoney(data.month.revenueExpected)}</b>
            </div>
            {canAddBook ? (
              <Link className={styles.btnDark} href={NEW_BOOK_PATH}>
                <Icon name="plus" size="sm" />
                {copy.balance.addBook}
              </Link>
            ) : null}
          </>
        ) : null}
      </CardState>
    </section>
  );
}
