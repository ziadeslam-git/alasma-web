import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import type { ReviewsPage } from '../api/reviews-api';
import styles from './reviews.module.css';

const STARS = [5, 4, 3, 2, 1] as const;

// The frame's ".bar" rows: how many approved reviews gave each number of stars, as the API counted them.
export function RatingBars({ distribution }: { distribution: ReviewsPage['ratingDistribution'] }) {
  const counts = new Map(distribution.map((row) => [row.rating, row.count]));
  const total = distribution.reduce((sum, row) => sum + row.count, 0);

  return (
    <div className={styles.bars}>
      {STARS.map((star) => (
        <div className={styles.bar} key={star}>
          <span>{formatNumber(star)}</span>
          <Icon name="sparkle" size="sm" />
          <progress
            aria-label={messages.reviews.starCount
              .replace('{star}', formatNumber(star))
              .replace('{count}', formatNumber(counts.get(star) ?? 0))}
            max={total || 1}
            value={counts.get(star) ?? 0}
          />
        </div>
      ))}
    </div>
  );
}
