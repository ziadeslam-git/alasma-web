import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';

import styles from './nav-bars.module.css';

// The pending count beside a menu entry. Hidden from the label read by a screen reader, which hears the full phrase.
export function NavBadge({ count }: { count: number }) {
  return (
    <>
      <span aria-hidden="true" className={styles.badge}>
        {formatNumber(count)}
      </span>
      <span className={styles.srOnly}>
        {messages.admin.nav.pendingBadge.replace('{count}', formatNumber(count))}
      </span>
    </>
  );
}
