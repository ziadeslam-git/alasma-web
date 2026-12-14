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
const NO_VALUE = '—';
const PAYMENT_METHODS = ['CashOnDelivery', 'ManualTransfer'] as const;

// "إجمالي المبيعات" of the frame: this month's realized revenue as the API sent it, and the expected revenue under it.
// The frame shows a percentage against last month: the app computes no money figures, so last month's own amount is
// shown. The payment methods are the ones the API has. The currency picker and the "new order" button are not drawn (V2): see the report.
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
            <div className={styles.deltaRow}>
              <span className={styles.dl}>
                {formatMoney(data.previousMonthRevenueRealized ?? 0)}
              </span>
              {copy.balance.deltaNote}
            </div>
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
            <div aria-label={copy.balance.paymentsTitle} className={styles.payBox} role="group">
              <div className={styles.payHead}>
                <b>{copy.balance.paymentsTitle}</b>
              </div>
              <div className={styles.payGrid}>
                {PAYMENT_METHODS.map((method) => {
                  const row = data.revenueByPaymentMethod?.find((item) => item.method === method);

                  return (
                    <div key={method} className={styles.mini2}>
                      <span className={styles.miniName}>{copy.balance.paymentMethods[method]}</span>
                      <b>{row ? formatMoney(row.revenue) : NO_VALUE}</b>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </CardState>
    </section>
  );
}
