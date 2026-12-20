'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button, type ButtonProps } from '@/shared/ui/button';

import styles from './submit-button.module.css';

// The wait after which the user is told to check the connection (the request itself is cut at 30 seconds).
export const SLOW_HINT_MS = 20_000;

type SubmitButtonProps = Omit<
  Extract<ButtonProps, { children: unknown }>,
  'loading' | 'onClick'
> & {
  isSubmitting: boolean;
  onSubmit: () => void;
};

// The submit button of the auth forms. While the request is pending it shows its loading state; a click on it sends
// nothing and answers «اهدى شوية»; past 20 seconds a hint asks the user to check the connection (Ziad, T069).
export function SubmitButton({ isSubmitting, onSubmit, ...rest }: SubmitButtonProps) {
  const text = messages.auth;
  const [isSlow, setIsSlow] = useState(false);
  const [isNudged, setIsNudged] = useState(false);

  useEffect(() => {
    if (!isSubmitting) return undefined;

    const timer = setTimeout(() => {
      // The connection hint takes over from an earlier «اهدى شوية».
      setIsSlow(true);
      setIsNudged(false);
    }, SLOW_HINT_MS);

    return () => {
      clearTimeout(timer);
      setIsSlow(false);
      setIsNudged(false);
    };
  }, [isSubmitting]);

  const hint = isNudged ? text.calmDown : isSlow ? text.slowConnection : '';

  return (
    <div className={styles.wrap}>
      <div
        className={isSubmitting ? styles.busy : undefined}
        onClick={isSubmitting ? () => setIsNudged(true) : undefined}
      >
        <Button {...rest} loading={isSubmitting} onClick={onSubmit} />
      </div>
      {hint ? (
        <p className={styles.hint} role="status">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
