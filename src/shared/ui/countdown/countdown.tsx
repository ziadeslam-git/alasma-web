'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';

import styles from './countdown.module.css';

const UNITS = [
  { key: 'days', seconds: 86_400, of: Number.POSITIVE_INFINITY },
  { key: 'hours', seconds: 3_600, of: 24 },
  { key: 'minutes', seconds: 60, of: 60 },
  { key: 'seconds', seconds: 1, of: 60 },
] as const;

// The ".cd" boxes of design/Offers.dc.html: the time left until the API's end of a discount. It is drawn in the browser
// only (the page is cached, so the server cannot know the time left) and disappears when the time is up.
export function Countdown({ endsAt }: { endsAt: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick);
    const timer = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  if (now === null) return null;

  const left = Math.floor((Date.parse(endsAt) - now) / 1000);

  if (!(left > 0)) return null;

  return (
    <div aria-label={messages.countdown.label} className={styles.countdown} role="timer">
      {UNITS.map(({ key, seconds, of }) => (
        <div key={key}>
          <b>{String(Math.floor(left / seconds) % of).padStart(2, '0')}</b>
          <span>{messages.countdown[key]}</span>
        </div>
      ))}
    </div>
  );
}
