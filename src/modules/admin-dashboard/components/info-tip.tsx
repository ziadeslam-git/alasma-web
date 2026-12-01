'use client';

import { useId } from 'react';

import messages from '@/i18n/messages/ar.json';

import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;

export type MetricKey = keyof typeof copy.metrics;

// The definition of a number. A real tooltip: the "i" button describes itself with it, it opens on hover and on
// keyboard focus, and it is also the button's accessible description.
export function InfoTip({ metric }: { metric: MetricKey }) {
  const tipId = useId();
  const name = copy.metrics[metric];

  return (
    <span className={styles.tipWrap}>
      <button
        aria-describedby={tipId}
        aria-label={copy.definitionLabel.replace('{name}', name)}
        className={styles.info}
        type="button"
      >
        i
      </button>
      <span className={styles.tip} id={tipId} role="tooltip">
        {copy.definitions[metric]}
      </span>
    </span>
  );
}
