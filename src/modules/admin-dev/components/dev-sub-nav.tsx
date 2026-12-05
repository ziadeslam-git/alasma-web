import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './dev.module.css';

const copy = messages.admin.settings;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmDev.dc.html .sub-t, in the frame's order. The built screens are links, the others are inert with the soon
// hint (null href). This page is reachable by the Developer role only, so the dev pill is always current here.
const ITEMS: readonly { current?: boolean; href: string | null; key: SubNavKey }[] = [
  { href: `${routes.admin}/settings`, key: 'settings' },
  { href: `${routes.admin}/shipping/zones`, key: 'rates' },
  { href: null, key: 'payMethods' },
  { href: `${routes.admin}/permissions`, key: 'permissions' },
  { href: `${routes.admin}/alerts`, key: 'alerts' },
  { href: `${routes.admin}/audit-log`, key: 'audit' },
  { current: true, href: `${routes.admin}/dev`, key: 'dev' },
];

export function DevSubNav() {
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
