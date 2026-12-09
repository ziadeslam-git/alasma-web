import messages from '@/i18n/messages/ar.json';

import styles from './soon.module.css';

export type SoonCheckboxProps = {
  ariaLabel: string;
  className?: string | undefined;
};

// A selection box whose bulk action is not built yet: drawn disabled with a visible "soon" badge beside it.
export function SoonCheckbox({ ariaLabel, className }: SoonCheckboxProps) {
  return (
    <span className={styles.inline}>
      <input aria-label={ariaLabel} className={className} disabled type="checkbox" />
      <span className={styles.badge}>{messages.site.soon}</span>
    </span>
  );
}
