'use client';

import styles from './permissions.module.css';

export type ToggleProps = {
  checked: boolean;
  disabled?: boolean;
  // A feature that is only partly on: the track is half filled, a click turns everything on.
  isPartial?: boolean;
  label: string;
  onChange: (next: boolean) => void;
};

// The frame's .sw switch: a real checkbox (role switch) over a painted track, 44px to touch.
export function Toggle({
  checked,
  disabled = false,
  isPartial = false,
  label,
  onChange,
}: ToggleProps) {
  return (
    <span className={isPartial ? `${styles.sw} ${styles.swPartial}` : styles.sw}>
      <input
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        role="switch"
        type="checkbox"
      />
      <i aria-hidden="true" />
    </span>
  );
}
