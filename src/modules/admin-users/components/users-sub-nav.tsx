import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './users.module.css';

const copy = messages.admin.usersPage;

// design/AdmUsers.dc.html .sub-t: the customers, the authors and the author page. «الناشرون» has no frame: it is the
// same pill, so the row is the same on every screen of this group.
export function UsersSubNav({ current = 'customers' }: { current?: 'customers' | 'team' }) {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      <Link
        aria-current={current === 'customers' ? 'page' : undefined}
        className={styles.subLink}
        href={`${routes.admin}/users`}
      >
        {copy.subNav.customers}
      </Link>
      <Link
        aria-current={current === 'team' ? 'page' : undefined}
        className={styles.subLink}
        href={`${routes.admin}/team`}
      >
        {copy.subNav.team}
      </Link>
      <Link className={styles.subLink} href={`${routes.admin}/authors`}>
        {copy.subNav.authors}
      </Link>
      <Link className={styles.subLink} href={`${routes.admin}/authors/new`}>
        {copy.subNav.authorPage}
      </Link>
      <Link className={styles.subLink} href={`${routes.admin}/publishers`}>
        {copy.subNav.publishers}
      </Link>
    </nav>
  );
}
