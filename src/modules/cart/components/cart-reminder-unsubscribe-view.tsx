'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getApiClient } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { Button } from '@/shared/ui/button';

import styles from './cart-reminder-unsubscribe.module.css';

const copy = messages.cartReminderUnsubscribe;

type State = 'idle' | 'sending' | 'done' | 'invalid';

// The opt-out link of the cart reminder e-mail: POST /cart-reminders/unsubscribe { token }. It asks for one press first,
// because mail scanners open links on their own. No design frame exists for this page.
export function CartReminderUnsubscribeView() {
  const token = useRef('');
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState<string | null>(null);

  // The token is read once and then removed from the address bar.
  useEffect(() => {
    if (token.current) {
      return;
    }

    token.current = new URLSearchParams(globalThis.location.search).get('token')?.trim() ?? '';
    globalThis.history.replaceState(globalThis.history.state, '', globalThis.location.pathname);
  }, []);

  const unsubscribe = async () => {
    if (!token.current) {
      setState('invalid');

      return;
    }

    setState('sending');
    setError(null);

    try {
      await getApiClient().POST('/api/v1/cart-reminders/unsubscribe', {
        body: { token: token.current },
      });
      setState('done');
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 400) {
        setState('invalid');

        return;
      }

      setError(getApiErrorMessage(failure as ApiError));
      setState('idle');
    }
  };

  const isAsking = state === 'idle' || state === 'sending';

  return (
    <div className={styles.view}>
      <h1>{copy.title}</h1>
      <p aria-live="polite">{isAsking ? copy.ask : copy[state]}</p>
      {error ? <p role="alert">{error}</p> : null}
      {isAsking ? (
        <Button fullWidth loading={state === 'sending'} onClick={() => void unsubscribe()}>
          {copy.confirm}
        </Button>
      ) : (
        <Link href={routes.home}>{copy.home}</Link>
      )}
    </div>
  );
}
