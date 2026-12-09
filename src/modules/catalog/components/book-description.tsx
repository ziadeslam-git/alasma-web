'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';

import styles from './book-details-view.module.css';

// About five lines of the description column: anything longer is folded behind "read more".
export const LONG_DESCRIPTION_LENGTH = 320;

export function BookDescription({ text }: { text: string }) {
  const labels = messages.catalog.detail.description;
  const [isOpen, setOpen] = useState(false);
  const isLong = text.length > LONG_DESCRIPTION_LENGTH;

  return (
    <>
      <p
        className={
          isLong && !isOpen ? `${styles.description} ${styles.folded}` : styles.description
        }
      >
        {text}
      </p>
      {isLong ? (
        <button
          aria-expanded={isOpen}
          className={styles.readMore}
          onClick={() => setOpen(!isOpen)}
          type="button"
        >
          {isOpen ? labels.readLess : labels.readMore}
        </button>
      ) : null}
    </>
  );
}
