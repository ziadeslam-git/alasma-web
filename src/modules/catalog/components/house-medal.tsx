import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import styles from './house-medal.module.css';

// Owner decision (2026-12-09): books of the house wear a gold medal with the quill in the cover corner.
export function HouseMedal({ isCompact = false }: { isCompact?: boolean }) {
  const label = messages.catalog.houseMedal;

  return (
    <span
      aria-label={label}
      className={isCompact ? `${styles.medal} ${styles.compact}` : styles.medal}
      role="img"
      title={label}
    >
      <Icon name="feather" size="md" />
    </span>
  );
}
