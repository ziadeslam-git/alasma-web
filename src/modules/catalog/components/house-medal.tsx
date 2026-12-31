import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import styles from './house-medal.module.css';

// Owner decision (2026-12-09): books of the house wear a gold medal with the quill in the cover corner.
export function HouseMedal({
  hasRibbon = false,
  isCompact = false,
}: {
  hasRibbon?: boolean;
  isCompact?: boolean;
}) {
  const label = messages.catalog.houseMedal;

  return (
    <span
      aria-label={label}
      className={[styles.medal, isCompact && styles.compact, hasRibbon && styles.belowRibbon]
        .filter(Boolean)
        .join(' ')}
      role="img"
      title={label}
    >
      <Icon name="feather" size="md" />
    </span>
  );
}
