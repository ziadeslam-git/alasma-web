import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './requests.module.css';

const copy = messages.admin.requestsPage;

// design/AdmManuscripts.dc.html .sub-t: the packages (a live page) and the publishing requests (this page).
export function RequestsSubNav() {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      <Link className={styles.subLink} href={`${routes.admin}/packages`}>
        {copy.subNav.packages}
      </Link>
      <Link
        aria-current="page"
        className={styles.subLink}
        href={`${routes.admin}/publishing-requests`}
      >
        {copy.subNav.requests}
      </Link>
    </nav>
  );
}
