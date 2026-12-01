import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './pages.module.css';

const copy = messages.admin.pages;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmPolicies.dc.html .sub-t, in the frame's order. Only the policies screen exists today: the other pills are
// inert with the soon hint (no href), never a link to a page that does not exist.
const ITEMS: readonly { current?: boolean; href: string | null; key: SubNavKey }[] = [
  { href: null, key: 'home' },
  { href: null, key: 'banners' },
  { href: null, key: 'events' },
  { href: null, key: 'stores' },
  { current: true, href: `${routes.admin}/pages`, key: 'policies' },
  { href: null, key: 'newsletter' },
];

export function PagesSubNav() {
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
