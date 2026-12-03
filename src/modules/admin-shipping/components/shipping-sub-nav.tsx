import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './shipping.module.css';

const copy = messages.admin.shipping;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmShipRates.dc.html .sub-t, in the frame's order. Only the shipping rates screen exists today: the other
// pills are inert with the soon hint (null href), never a link to a page that does not exist.
const ITEMS: readonly { current?: boolean; href: string | null; key: SubNavKey }[] = [
  { href: `${routes.admin}/settings`, key: 'settings' },
  { current: true, href: `${routes.admin}/shipping/zones`, key: 'rates' },
  { href: null, key: 'payMethods' },
  { href: `${routes.admin}/permissions`, key: 'permissions' },
  { href: `${routes.admin}/alerts`, key: 'alerts' },
  { href: null, key: 'audit' },
  { href: null, key: 'dev' },
];

export function ShippingSubNav() {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {ITEMS.map(({ current, href, key }) =>
        href ? (
          <Link
            key={key}
            aria-current={current ? 'page' : undefined}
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
        ),
      )}
    </nav>
  );
}
