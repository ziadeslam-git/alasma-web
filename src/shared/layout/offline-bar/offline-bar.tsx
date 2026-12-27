'use client';

import messages from '@/i18n/messages/ar.json';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';

import styles from './offline-bar.module.css';

// A slim bar at the top of every page while the browser has no connection, so a failed action is understood at once and
// not read as a broken site. It disappears by itself when the connection comes back.
export function OfflineBar() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <p className={styles.bar} role="status">
      {messages.site.offline}
    </p>
  );
}
