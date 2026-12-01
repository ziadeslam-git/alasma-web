'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { hasPermission } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { EmptyState } from '@/shared/ui/empty-state';

import styles from './dashboard.module.css';

const copy = messages.admin.dashboard.shortcuts;

const SHORTCUTS = [
  { key: 'orders', path: `${routes.admin}/orders` },
  { key: 'payments', path: `${routes.admin}/payments` },
  { key: 'prints', path: `${routes.admin}/orders/prints` },
] as const;

// What an Admin without the dashboard sees on /admin: the order screens they can open. The links need the same
// permission as the nav items (Orders.View); nothing here calls the dashboard API.
export function ShortcutsPage({ isFlagOff }: { isFlagOff: boolean }) {
  const { user } = useAuth();
  const canOpenOrders = hasPermission(user?.permissions ?? [], ADMIN_PERMISSIONS.ordersView);

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{messages.admin.shell.landingTitle}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>
      {isFlagOff ? (
        <p className={styles.note} role="note">
          {copy.flagOff}
        </p>
      ) : null}
      {canOpenOrders ? (
        <section aria-label={copy.title} className={styles.pan}>
          <h2 className={styles.panTitle}>{copy.title}</h2>
          <ul className={styles.shortcuts}>
            {SHORTCUTS.map((item) => (
              <li key={item.key}>
                <Link className={styles.shortcut} href={item.path}>
                  {copy.items[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <EmptyState description={copy.empty} icon="list" title={copy.title} />
      )}
    </>
  );
}
