'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';

import styles from './admin-orders.module.css';

const copy = messages.admin.orders;

type SubNavKey = keyof typeof copy.subNav;

type SubNavItem = {
  // null: the screen is not built yet, so the pill is drawn inert. Give it its path when its task lands.
  href: string | null;
  // Drawn only for a limited (view-only) admin: the owner and full admins never see it (Ziad, 2026-12-18).
  isLimitedOnly?: boolean;
  key: SubNavKey;
};

// design/AdmOrders.dc.html .sub-t. The list, the payment review, shipping zones, reservations and the printed reports exist today.
const ITEMS: readonly SubNavItem[] = [
  { href: `${routes.admin}/orders`, key: 'all' },
  { href: `${routes.admin}/orders`, isLimitedOnly: true, key: 'adminView' },
  { href: `${routes.admin}/payments`, key: 'payments' },
  { href: `${routes.admin}/shipping/zones`, key: 'shipping' },
  { href: `${routes.admin}/carts`, key: 'carts' },
  { href: `${routes.admin}/reservations`, key: 'reservations' },
  { href: `${routes.admin}/orders/prints`, key: 'prints' },
];

type OrdersSubNavProps = {
  // The pill marked as the current page. The list is "all"; an order page marks none ("details").
  current?: SubNavKey;
};

export function OrdersSubNav({ current = 'all' }: OrdersSubNavProps) {
  const canChange = useCan(ADMIN_PERMISSIONS.ordersChangeStatus);
  const canCancel = useCan(ADMIN_PERMISSIONS.ordersCancel);
  const isLimited = !canChange && !canCancel;
  const items = ITEMS.filter((item) => !item.isLimitedOnly || isLimited);

  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {items.map(({ href, key }) => {
        return href ? (
          <Link
            key={key}
            aria-current={key === current ? 'page' : undefined}
            className={styles.subLink}
            href={href}
          >
            {copy.subNav[key]}
          </Link>
        ) : (
          <span
            key={key}
            aria-disabled="true"
            className={`${styles.subLink} ${styles.subSoon}`}
            title={copy.soon}
          >
            {copy.subNav[key]}
            <span className={styles.srOnly}>{` (${copy.soon})`}</span>
          </span>
        );
      })}
    </nav>
  );
}
