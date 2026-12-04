import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './admin-books.module.css';

const copy = messages.admin.books;

type SubNavKey = keyof typeof copy.subNav;

// design/AdmBooks.dc.html .sub-t, in the frame's order. The list, the book form, the stock page, the quotes and the
// reviews exist today; the rest are inert pills.
const ITEMS: readonly { href: string | null; key: SubNavKey }[] = [
  { href: `${routes.admin}/books`, key: 'all' },
  { href: `${routes.admin}/books/new`, key: 'edit' },
  { href: `${routes.admin}/categories`, key: 'categories' },
  { href: `${routes.admin}/stock`, key: 'stock' },
  { href: `${routes.admin}/quotes`, key: 'quotes' },
  { href: `${routes.admin}/reviews`, key: 'reviews' },
];

export function BooksSubNav({
  current = 'all',
}: {
  current?: 'all' | 'categories' | 'edit' | 'quotes' | 'reviews' | 'stock';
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
