'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { ROLES } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';

import styles from './audit.module.css';

const copy = messages.admin.settings;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmAudit.dc.html .sub-t, in the frame's order (the same pills as the other settings screens). The built screens
// are links, the others are inert with the soon hint (null href), never a link to a page that does not exist.
const ITEMS: readonly { current?: boolean; href: string | null; key: SubNavKey }[] = [
  { href: `${routes.admin}/settings`, key: 'settings' },
  { href: `${routes.admin}/shipping/zones`, key: 'rates' },
  { href: null, key: 'payMethods' },
  { href: `${routes.admin}/permissions`, key: 'permissions' },
  { href: `${routes.admin}/alerts`, key: 'alerts' },
  { current: true, href: `${routes.admin}/audit-log`, key: 'audit' },
  { href: `${routes.admin}/dev`, key: 'dev' },
];

export function AuditSubNav() {
  const { user } = useAuth();
  // The developer section is for the Developer role only: nobody else is shown that it exists.
  const isDeveloper = user?.roles.includes(ROLES.developer) ?? false;

  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {ITEMS.filter(({ key }) => key !== 'dev' || isDeveloper).map(({ current, href, key }) =>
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
