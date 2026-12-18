import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './pages.module.css';

const copy = messages.admin.pages;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmPolicies.dc.html .sub-t, in the frame's order. The policies, banners, events and newsletter screens exist today: the other
// pills are inert with the soon hint (no href), never a link to a page that does not exist.
const ITEMS: readonly { href: string | null; key: SubNavKey }[] = [
  { href: `${routes.admin}/home-sections`, key: 'home' },
  { href: `${routes.admin}/highlights`, key: 'highlights' },
  { href: `${routes.admin}/banners`, key: 'banners' },
  { href: `${routes.admin}/events`, key: 'events' },
  { href: `${routes.admin}/stores`, key: 'stores' },
  { href: `${routes.admin}/pages`, key: 'policies' },
  { href: `${routes.admin}/newsletter`, key: 'newsletter' },
];

export function PagesSubNav({
  current = 'policies',
}: {
  current?: 'banners' | 'events' | 'home' | 'stores' | 'highlights' | 'newsletter' | 'policies';
}) {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {ITEMS.map(({ href, key }) =>
        href ? (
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
        ),
      )}
    </nav>
  );
}
