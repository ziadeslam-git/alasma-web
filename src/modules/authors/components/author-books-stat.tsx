import messages from '@/i18n/messages/ar.json';

import styles from './authors.module.css';

// design/Author.dc.html (.ph2 .st). The number is the books list's own total; nothing is shown when it did not load.
export function AuthorBooksStat({ total }: { total: number | null }) {
  if (total === null) return null;
  return (
    <div className={styles.stat}>
      <b>{total}</b>
      <span>{messages.authors.booksInStore}</span>
    </div>
  );
}
