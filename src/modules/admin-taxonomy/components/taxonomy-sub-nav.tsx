import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;

export type TaxonomyNavKey = 'authorPage' | 'authors' | 'publishers';

// design/AdmAuthors.dc.html .sub-t: العملاء / المؤلفون / صفحة مؤلف. "الناشرون" has no frame: it is the same pill. The
// customers screen is not built yet: the same pill, inert.
const ITEMS: readonly { href: string | null; key: keyof typeof copy.subNav }[] = [
  { href: null, key: 'customers' },
  { href: `${routes.admin}/authors`, key: 'authors' },
  { href: `${routes.admin}/authors/new`, key: 'authorPage' },
  { href: `${routes.admin}/publishers`, key: 'publishers' },
];

export function TaxonomySubNav({ current }: { current: TaxonomyNavKey }) {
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
