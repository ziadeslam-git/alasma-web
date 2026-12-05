import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './users.module.css';

const copy = messages.admin.usersPage;

// design/AdmUsers.dc.html .sub-t: the customers, the authors and the author page. «صفحة مؤلف» has no screen of its own
// (authors are edited from their list), so it is inert with the soon hint, never a link to a page that does not exist.
export function UsersSubNav() {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      <Link aria-current="page" className={styles.subLink} href={`${routes.admin}/users`}>
        {copy.subNav.customers}
      </Link>
      <Link className={styles.subLink} href={`${routes.admin}/authors`}>
        {copy.subNav.authors}
      </Link>
      <span
        aria-disabled="true"
        className={`${styles.subLink} ${styles.subSoon}`}
        title={copy.soon}
      >
        {copy.subNav.authorPage}
        <span className={styles.srOnly}>{` (${copy.soon})`}</span>
      </span>
    </nav>
  );
}
