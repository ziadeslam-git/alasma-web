'use client';

import { useSyncExternalStore } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getUploadProgress, subscribeUploadProgress } from '@/shared/lib/api/upload-progress';
import { formatNumber } from '@/shared/lib/format';

import styles from './progress.module.css';

const copy = messages.admin.uploader;

// Over the picture that is being sent: the percentage and a bar. Draws nothing when nothing is uploading.
export function UploadOverlay() {
  const percent = useSyncExternalStore(subscribeUploadProgress, getUploadProgress, () => null);

  if (percent === null) return null;

  return (
    <span aria-label={copy.uploading} className={styles.overlay} role="status">
      <b>{`${formatNumber(percent)}%`}</b>
      <progress className={styles.bar} max={100} value={percent} />
      <span>{copy.uploading}</span>
    </span>
  );
}

// For a form with no picture box: a place that shows the percentage, and takes no room when nothing is uploading.
export function UploadSlot() {
  return (
    <div className={styles.slot}>
      <UploadOverlay />
    </div>
  );
}
