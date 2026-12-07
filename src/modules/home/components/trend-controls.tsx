'use client';

import { Icon } from '@/shared/ui/icon';

import styles from './home-soon-sections.module.css';

type TrendControlsProps = {
  nextLabel: string;
  previousLabel: string;
  rowId: string;
};

// The two square arrows above the trending row. They move the row by one screen; in RTL "next" is towards the left.
export function TrendControls({ nextLabel, previousLabel, rowId }: TrendControlsProps) {
  const scroll = (direction: 1 | -1) => {
    const row = document.getElementById(rowId);
    row?.scrollBy({ behavior: 'smooth', left: direction * row.clientWidth });
  };

  return (
    <div className={styles.trendControls}>
      <button
        aria-label={previousLabel}
        className={styles.squareButton}
        onClick={() => scroll(1)}
        type="button"
      >
        <Icon name="arrow-r" size="sm" />
      </button>
      <button
        aria-label={nextLabel}
        className={`${styles.squareButton} ${styles.squareButtonFilled}`}
        onClick={() => scroll(-1)}
        type="button"
      >
        <Icon name="arrow" size="sm" />
      </button>
    </div>
  );
}
