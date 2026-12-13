'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { getApiClient } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatNumber } from '@/shared/lib/format';

import { useIsBookStaff } from '../hooks/use-is-book-staff';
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

// The requests of publisher staff waiting for the owner. A failed count only hides the number.
function usePendingRequests(isOwner: boolean) {
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (!isOwner) return;

    let isActive = true;

    getApiClient()
      .GET('/api/v1/admin/book-requests/counts', { cache: 'no-store' })
      .then(({ data }) => isActive && setPending(data?.pending ?? 0))
      .catch(() => undefined);

    return () => {
      isActive = false;
    };
  }, [isOwner]);

  return pending;
}

export function BooksSubNav({
  current = 'all',
}: {
  current?: 'all' | 'categories' | 'edit' | 'quotes' | 'reviews' | 'stock';
}) {
  // Publisher staff have the list and the form only: the other pages answer them 403.
  const isStaffMember = useIsBookStaff();
  const isOwner = useCan(ADMIN_PERMISSIONS.rolesManage);
  const pending = usePendingRequests(isOwner);
  const items = isStaffMember ? ITEMS.filter(({ key }) => key === 'all' || key === 'edit') : ITEMS;

  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {items.map(({ href, key }) =>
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
      {isOwner || isStaffMember ? (
        <Link className={styles.subLink} href={`${routes.admin}/book-requests`}>
          {isOwner ? copy.requests : copy.ownRequests}
          {pending > 0 ? <span className={styles.subCount}>{formatNumber(pending)}</span> : null}
        </Link>
      ) : null}
    </nav>
  );
}
