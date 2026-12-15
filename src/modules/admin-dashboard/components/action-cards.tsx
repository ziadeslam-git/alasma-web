'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { hasPermission, isBuiltAdminRoute } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import {
  ADMIN_FLAGS,
  ADMIN_PERMISSIONS,
  type AdminFlag,
  type AdminPermission,
} from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatNumber } from '@/shared/lib/format';

import type { DashboardSummary } from '../api/dashboard-api';
import type { CardLoad } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;

type ActionKey = keyof typeof copy.actions;

type ActionConfig = {
  // The permission and the flag of the PAGE the card opens: a card is hidden when the user could not open it.
  flag?: AdminFlag;
  key: ActionKey;
  path: string;
  permission: AdminPermission;
  query?: string;
};

// Same order as the summary. A card whose page is not built yet stays inert with the soon hint (isBuiltAdminRoute).
const ACTIONS: readonly ActionConfig[] = [
  {
    key: 'pendingPaymentReviews',
    path: `${routes.admin}/payments`,
    permission: ADMIN_PERMISSIONS.paymentsReview,
  },
  {
    key: 'pendingBookRequests',
    path: `${routes.admin}/book-requests`,
    permission: ADMIN_PERMISSIONS.rolesManage,
  },
  {
    flag: ADMIN_FLAGS.ordersAlerts,
    key: 'openAlertsCount',
    path: `${routes.admin}/alerts`,
    permission: ADMIN_PERMISSIONS.alertsView,
  },
  {
    key: 'lowStockBooks',
    path: `${routes.admin}/books`,
    permission: ADMIN_PERMISSIONS.booksEdit,
    query: '?view=lowStock',
  },
  {
    flag: ADMIN_FLAGS.publishingManuscriptRequests,
    key: 'newPackageRequests',
    path: `${routes.admin}/publishing-requests`,
    permission: ADMIN_PERMISSIONS.packageRequestsManage,
  },
];

function ActionCard({ config, count }: { config: ActionConfig; count: number }) {
  const label = copy.actions[config.key];
  const body = (
    <>
      <span className={styles.actionLabel}>{label}</span>
      <span className={styles.big}>{formatNumber(count)}</span>
    </>
  );

  if (!isBuiltAdminRoute(config.path)) {
    return (
      <li className={`${styles.action} ${styles.actionSoon}`}>
        <div aria-disabled="true" className={styles.actionBody}>
          {body}
          <span className={styles.soonTag}>{copy.actionSoon}</span>
        </div>
      </li>
    );
  }

  return (
    <li className={styles.action}>
      <Link className={styles.actionBody} href={`${config.path}${config.query ?? ''}`}>
        {body}
        <span className={styles.openTag}>{copy.actionOpen}</span>
      </Link>
    </li>
  );
}

export function ActionCards({ state }: { state: CardLoad<DashboardSummary> }) {
  const { user } = useAuth();
  const { data } = state;
  const isFlagOn = (flag: AdminFlag | undefined) =>
    flag === undefined || user?.features.some((f) => f.key === flag && f.isEnabled) === true;
  const visible = ACTIONS.filter(
    (config) =>
      hasPermission(user?.permissions ?? [], config.permission) &&
      isFlagOn(config.flag) &&
      // null is the API's «not yours to see», which a zero would hide.
      data?.[config.key] !== null,
  );

  // Nothing to show when the user may open none of the pages: no empty box.
  if (visible.length === 0) return null;

  return (
    <section aria-label={copy.actionsTitle} className={styles.pan}>
      <h2 className={styles.panTitle}>{copy.actionsTitle}</h2>
      <CardState
        error={state.error}
        hasData={data !== null}
        isLoading={state.isLoading}
        onRetry={state.retry}
      >
        <ul className={styles.actions}>
          {visible.map((config) => (
            <ActionCard key={config.key} config={config} count={data?.[config.key] ?? 0} />
          ))}
        </ul>
      </CardState>
    </section>
  );
}
