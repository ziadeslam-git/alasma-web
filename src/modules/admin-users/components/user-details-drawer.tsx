'use client';

import Link from 'next/link';
import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { formatDate, formatMoney } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';

import { useUserDetails } from '../hooks/use-user-details';
import { canChangeRole, canToggleStatus, type Actor } from '../lib/user-rules';
import { RoleChange } from './role-change';
import { RoleLabel } from './role-label';
import { UserAvatar } from './user-avatar';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
const orderStatuses: Record<string, string> = messages.admin.status.order;

export type UserDetailsDrawerProps = {
  actor: Actor;
  canManage: boolean;
  onChanged: () => void;
  onClose: () => void;
  onToggle: (user: { id: number; isActive: boolean }) => void;
  // Bumped by the page after a status change, so the panel reads the account again.
  reloadCount: number;
  userId: number;
};

// The details of one account: its orders count, the total of the non-cancelled orders, the last 5 orders, and (for
// Users.Manage) the status and role actions the role matrix allows. The frame has no details screen, so the panel reuses
// the shared drawer and the frame's own tokens.
export function UserDetailsDrawer({
  actor,
  canManage,
  onChanged,
  onClose,
  onToggle,
  reloadCount,
  userId,
}: UserDetailsDrawerProps) {
  const [retryCount, setRetryCount] = useState(0);
  const { data, error, isLoading } = useUserDetails(userId, reloadCount + retryCount);
  const canViewOrders = useCan(ADMIN_PERMISSIONS.ordersView);

  return (
    <Drawer
      closeLabel={copy.details.close}
      open
      title={copy.details.title}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {isLoading ? (
        <p className={styles.panelNote} role="status">
          {copy.details.loading}
        </p>
      ) : null}
      {error ? (
        <div className={styles.panelNote} role="alert">
          <p>{getAdminErrorMessage(error.messageKey)}</p>
          <Button variant="outline" onClick={() => setRetryCount((count) => count + 1)}>
            {copy.details.retry}
          </Button>
        </div>
      ) : null}
      {data ? (
        <div className={styles.details}>
          <div className={styles.cellUser}>
            <UserAvatar name={data.name} />
            <div>
              <b>{data.name}</b>
              <small className={styles.email} dir="ltr">
                {data.email}
              </small>
              {data.phone ? (
                <small className={styles.email} dir="ltr">
                  {data.phone}
                </small>
              ) : null}
            </div>
          </div>
          <div className={styles.chips}>
            <span className={`${styles.chip} ${styles.chipIn}`}>
              <RoleLabel role={data.role} />
            </span>
            <span className={`${styles.chip} ${data.isActive ? styles.chipOk : styles.chipNo}`}>
              {data.isActive ? copy.status.active : copy.status.inactive}
            </span>
            <span
              className={`${styles.chip} ${data.emailConfirmed ? styles.chipIn : styles.chipGray}`}
            >
              {data.emailConfirmed ? copy.emailConfirmed : copy.emailPending}
            </span>
          </div>
          <dl className={styles.stats}>
            <div>
              <dt>{copy.details.orders}</dt>
              <dd>{data.orders.count}</dd>
            </div>
            <div>
              <dt>{copy.details.total}</dt>
              <dd>{formatMoney(data.orders.total)}</dd>
              <small>{copy.details.totalHint}</small>
            </div>
            <div>
              <dt>{copy.columns.createdAt}</dt>
              <dd>{data.createdAt ? formatDate(data.createdAt) : '—'}</dd>
            </div>
            <div>
              <dt>{copy.details.lastLogin}</dt>
              <dd>
                {data.lastLoginAt ? formatDate(data.lastLoginAt) : copy.details.neverLoggedIn}
              </dd>
            </div>
          </dl>
          <section aria-labelledby="user-recent-title">
            <h3 className={styles.sectionTitle} id="user-recent-title">
              {copy.details.recent}
            </h3>
            {data.orders.recent.length === 0 ? (
              <p className={styles.panelNote}>{copy.details.noOrders}</p>
            ) : (
              <ul className={styles.orders}>
                {data.orders.recent.slice(0, 5).map((order) => (
                  <li key={order.id}>
                    {canViewOrders ? (
                      <Link href={`${routes.admin}/orders/${order.id}`}>{order.orderNumber}</Link>
                    ) : (
                      <span>{order.orderNumber}</span>
                    )}
                    <span>{orderStatuses[order.status] ?? order.status}</span>
                    <span>{formatMoney(order.total)}</span>
                    <span>{formatDate(order.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {canManage && canChangeRole(actor, data) ? (
            <RoleChange
              key={`${data.id}-${data.role ?? ''}`}
              currentRole={data.role}
              userId={data.id}
              onChanged={onChanged}
            />
          ) : null}
          {canManage && canToggleStatus(actor, data) ? (
            <Button
              variant={data.isActive ? 'outline' : 'primary'}
              onClick={() => onToggle({ id: data.id, isActive: data.isActive })}
            >
              {data.isActive ? copy.actions.disable : copy.actions.enable}
            </Button>
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}
