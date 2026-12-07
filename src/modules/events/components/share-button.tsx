'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import styles from './events.module.css';

const copy = messages.events;

// The device's share sheet where there is one, otherwise the link goes to the clipboard.
export function ShareButton({ title }: { title: string }) {
  const [isCopied, setIsCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      setIsCopied(true);
    } catch {
      // The visitor closed the sheet, or the browser refused: nothing to report.
    }
  };

  return (
    <button className={`${styles.outline} ${styles.large}`} onClick={share} type="button">
      <Icon name="share" size="sm" />
      <span aria-live="polite">{isCopied ? copy.copied : copy.share}</span>
    </button>
  );
}
