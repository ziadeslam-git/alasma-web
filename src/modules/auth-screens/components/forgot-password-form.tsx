'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAuthTimeoutApiClient } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import { ApiError } from '@/shared/lib/api';
import { ButtonLink } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';

import { getAuthErrorMessage } from '../auth-error';
import { focusFirstInvalid } from '../field-errors';
import { useRetryWait } from '../use-retry-wait';
import { validateForgotPassword } from '../validation';
import { AuthMessage } from './auth-message';
import { placeholders } from '../placeholders';
import styles from './form.module.css';
import { SubmitButton } from './submit-button';

const fieldOrder = ['email'] as const;

export function ForgotPasswordForm() {
  const text = messages.auth;
  const formRef = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [alert, setAlert] = useState('');
  const [isDone, setIsDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // 429: the button stays disabled and counts down until Retry-After has passed.
  const wait = useRetryWait();

  const submit = async () => {
    if (isSubmitting || wait.isWaiting) {
      return;
    }

    const found = validateForgotPassword({ email }, text);
    setErrors(found);

    if (focusFirstInvalid(formRef.current, fieldOrder, found)) {
      return;
    }

    setAlert('');
    setIsSubmitting(true);

    try {
      // The API answers 202 whatever the address, so the success state below never tells whether it exists.
      await getAuthTimeoutApiClient().POST('/api/v1/auth/forgot-password', {
        body: { email: email.trim() },
      });
      setIsDone(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setAlert(getAuthErrorMessage(error));
        wait.startFrom(error);
      } else {
        setAlert(messages.apiErrors.generic);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isDone) {
    return (
      <AuthMessage description={text.forgotSuccessDescription} title={text.forgotSuccessTitle}>
        <ButtonLink href={routes.login}>{text.backToLogin}</ButtonLink>
      </AuthMessage>
    );
  }

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      ref={formRef}
    >
      <Link className={`${styles.link} ${styles.back}`} href={routes.login}>
        <Icon name="arrow-r" size="sm" />
        {text.backToLogin}
      </Link>
      <h1>{text.forgotTitle}</h1>
      <p>{text.forgotDescription}</p>
      {alert ? <p role="alert">{alert}</p> : null}
      {wait.isWaiting ? (
        <p role="status">{text.retryAfter.replace('{seconds}', String(wait.remaining))}</p>
      ) : null}
      <Field error={errors.email} label={text.email} required>
        <Input
          autoComplete="email"
          dir="ltr"
          disabled={isSubmitting}
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder={placeholders.email}
          type="email"
          value={email}
        />
      </Field>
      <SubmitButton
        isSubmitting={isSubmitting}
        disabled={wait.isWaiting}
        fullWidth

        onSubmit={() => void submit()}
        size="lg"
      >
        {text.sendResetLink}
      </SubmitButton>
      <div className={styles.note}>
        <Icon name="mail" size="sm" />
        <span>{text.forgotNote}</span>
      </div>
    </form>
  );
}
