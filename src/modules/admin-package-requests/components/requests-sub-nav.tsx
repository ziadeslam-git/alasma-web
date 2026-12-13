import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './requests.module.css';

const copy = messages.admin.requestsPage;
const packagesCopy = messages.admin.packagesPage;

// design/AdmManuscripts.dc.html .sub-t: the packages and the publishing requests. The sections and the
// manuscript types are views of the packages page, so the row is the same four pills on both.
export function RequestsSubNav() {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      <Link className={styles.subLink} href={`${routes.admin}/packages`}>
        {copy.subNav.packages}
      </Link>
      <Link className={styles.subLink} href={`${routes.admin}/packages?view=sections`}>
        {packagesCopy.views.sections}
      </Link>
      <Link className={styles.subLink} href={`${routes.admin}/packages?view=types`}>
        {packagesCopy.views.types}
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
