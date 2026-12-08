import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import styles from './search-empty-card.module.css';

// The "no results" card of design/SearchEmpty.dc.html. Its three suggestion words are left out: there is no data for
// them (most searched is deferred to V2).
export function SearchEmptyCard() {
  const text = messages.catalog.page;

  return (
    <div className={styles.card}>
      <Icon className={styles.icon ?? ''} name="search" size="lg" />
      <h2 className={styles.title}>{text.searchEmptyTitle}</h2>
      <p className={styles.text}>{text.searchEmptyDescription}</p>
    </div>
  );
}
