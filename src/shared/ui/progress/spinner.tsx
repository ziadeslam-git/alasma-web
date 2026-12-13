import { Icon } from '@/shared/ui/icon';

import styles from './progress.module.css';

// The icon of a save button: the check, or a turning circle while the request is in flight.
export function SaveIcon({ isBusy }: { isBusy: boolean }) {
  if (isBusy) return <span aria-hidden="true" className={styles.spinner} />;

  return <Icon name="check" size="sm" />;
}
