'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ensureFreshSession, getAuthTimeoutApiClient, useAuth } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import { ApiError } from '@/shared/lib/api';
import { Button, ButtonLink } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';

import { useLinkParams } from '../use-link-params';
import { AuthMessage } from './auth-message';
import styles from './form.module.css';

type ConfirmState = 'loading' | 'success' | 'invalid' | 'network';

type ChangeLink = { token: string; userId: number; newEmail: string };

// The link sent to the NEW address: POST /auth/confirm-email-change. One message covers a bad, expired or used token,
// so the page never says whether an address has an account.
export function ConfirmEmailChangeView() {
  const text = messages.auth;
  const link = useLinkParams();
  const { status } = useAuth();
  const [state, setState] = useState<ConfirmState>('loading');
  const [pending, setPending] = useState<ChangeLink | null>(null);
  // The token is single-use: the page calls once, and again only from the retry button.
  const hasCalled = useRef(false);
  const hasRefreshed = useRef(false);

  const confirm = useCallback(async (body: ChangeLink) => {
    setState('loading');

    try {
      await getAuthTimeoutApiClient().POST('/api/v1/auth/confirm-email-change', { body });
      setState('success');
    } catch (error) {
      const isNetwork =
        error instanceof ApiError && (error.kind === 'network' || error.kind === 'timeout');
      setState(isNetwork ? 'network' : 'invalid');
    }
  }, []);

  useEffect(() => {
    if (link === null || hasCalled.current) {
      return;
    }

    hasCalled.current = true;

    if (!link.token || !link.email) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the link is only readable after mount
      setState('invalid');

      return;
    }

    const body = { newEmail: link.email, token: link.token, userId: link.userId };
    setPending(body);
    void confirm(body);
  }, [confirm, link]);

  // A signed-in visitor gets a token that carries the new address.
  useEffect(() => {
    if (state !== 'success' || status !== 'authenticated' || hasRefreshed.current) {
      return;
    }

    hasRefreshed.current = true;
    ensureFreshSession({ force: true }).catch(() => undefined);
  }, [state, status]);

  if (state === 'loading') {
    return (
      <div aria-busy="true" className={styles.form}>
        <h1>{text.emailChangeLoadingTitle}</h1>
        <p>{text.confirmLoadingDescription}</p>
        <Skeleton shape="block" />
      </div>
    );
  }

  if (state === 'success') {
    return (
      <AuthMessage
        description={text.emailChangeSuccessDescription}
        title={text.emailChangeSuccessTitle}
      >
        {status === 'authenticated' ? (
          <ButtonLink href={routes.books}>{text.continueToStore}</ButtonLink>
        ) : (
          <ButtonLink href={routes.login}>{text.login}</ButtonLink>
        )}
      </AuthMessage>
    );
  }

  if (state === 'network') {
    return (
      <AuthMessage
        description={messages.apiErrors.kind.network}
        title={text.emailChangeFailedTitle}
      >
        <Button
          fullWidth
          onClick={() => {
            if (pending) {
              void confirm(pending);
            }
          }}
        >
          {text.retry}
        </Button>
        <ButtonLink href={routes.login} variant="ghost">
          {text.backToLogin}
        </ButtonLink>
      </AuthMessage>
    );
  }

  return (
    <AuthMessage
      description={text.emailChangeInvalidDescription}
      title={text.emailChangeFailedTitle}
    >
      <ButtonLink href={routes.login} variant="ghost">
        {text.backToLogin}
      </ButtonLink>
    </AuthMessage>
  );
}
