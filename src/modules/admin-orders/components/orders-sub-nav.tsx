import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './admin-orders.module.css';

const copy = messages.admin.orders;

type SubNavKey = keyof typeof copy.subNav;

type SubNavItem = {
  // null: the screen is not built yet, so the pill is drawn inert. Give it its path when its task lands.
  href: string | null;
  key: SubNavKey;
};

// design/AdmOrders.dc.html .sub-t. The list, the payment review, shipping zones, reservations and the printed reports exist today.
const ITEMS: readonly SubNavItem[] = [
  { href: `${routes.admin}/orders`, key: 'all' },
  { href: null, key: 'adminView' },
  { href: `${routes.admin}/payments`, key: 'payments' },
  { href: `${routes.admin}/shipping/zones`, key: 'shipping' },
  { href: null, key: 'carts' },
  { href: `${routes.admin}/reservations`, key: 'reservations' },
  { href: `${routes.admin}/orders/prints`, key: 'prints' },
];

type OrdersSubNavProps = {
  // The pill marked as the current page. The list is "all"; an order page marks none ("details").
  current?: SubNavKey;
};

export function OrdersSubNav({ current = 'all' }: OrdersSubNavProps) {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {ITEMS.map(({ href, key }) => {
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
