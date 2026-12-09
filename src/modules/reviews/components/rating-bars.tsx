import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import styles from './reviews.module.css';

const STARS = [5, 4, 3, 2, 1] as const;

export function RatingBars() {
  return (
    <div aria-hidden="true" className={styles.bars}>
      {STARS.map((star) => (
        <div className={styles.bar} key={star}>
          <span>{formatNumber(star)}</span>
          <Icon name="sparkle" size="sm" />
          <i />
        </div>
      ))}
    </div>
  );
}
