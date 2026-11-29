import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './admin-books.module.css';

const copy = messages.admin.books;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmBooks.dc.html .sub-t, in the frame's order. Only the list exists today; the rest are inert pills.
const ITEMS: readonly { href: string | null; key: SubNavKey }[] = [
  { href: `${routes.admin}/books`, key: 'all' },
  { href: null, key: 'edit' },
  { href: null, key: 'categories' },
  { href: null, key: 'stock' },
  { href: null, key: 'quotes' },
  { href: null, key: 'reviews' },
];

export function BooksSubNav() {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {ITEMS.map(({ href, key }) =>
        href ? (
          <Link key={key} aria-current="page" className={styles.subLink} href={href}>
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
