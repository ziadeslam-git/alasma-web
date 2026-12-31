'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAuthApi, ResendConfirmation } from '@/modules/auth';
import { routes, staticPageRoute } from '@/shared/config/routes';
import { ApiError } from '@/shared/lib/api';
import { toLatinDigits } from '@/shared/lib/format';
import { ButtonLink } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { FeatureGate, FeatureLink } from '@/shared/ui/soon';

import { getAuthErrorMessage } from '../auth-error';
import { focusFirstInvalid, mapFieldErrors } from '../field-errors';
import { validateRegister } from '../validation';
import { placeholders } from '../placeholders';
import styles from './form.module.css';
import { NewPasswordField } from './new-password-field';
import { useRetryWait } from '../use-retry-wait';
import { SubmitButton } from './submit-button';
import { PasswordInput } from './password-input';

// The API before the neutral register reply answered 409 for an existing email. Showing the same screen as a success keeps
// this form working against that version too, so the deploy order of the two sides does not matter.
const LEGACY_EMAIL_TAKEN = { code: 'auth_email_taken', status: 409 } as const;

const fieldOrder = ['fullName', 'email', 'phone', 'password', 'confirmPassword', 'terms'] as const;

export function RegisterForm() {
  const text = messages.auth;
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({
    confirmPassword: '',
    email: '',
    fullName: '',
    password: '',
    phone: '',
    terms: false,
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [alert, setAlert] = useState('');
  const [isDone, setIsDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const wait = useRetryWait();

  const submit = async () => {
    if (isSubmitting || wait.isWaiting) {
      return;
    }

    const found = validateRegister(values, text);
    setErrors(found);

    if (focusFirstInvalid(formRef.current, fieldOrder, found)) {
      return;
    }

    setAlert('');
    setIsSubmitting(true);

    try {
      // confirmPassword and terms are checked here only; the API does not take them
      await getAuthApi().register({
        email: values.email.trim(),
        fullName: values.fullName.trim(),
        password: values.password,
        phone: values.phone.trim(),
      });
      setIsDone(true);
    } catch (error) {
      wait.startFrom(error);

      if (
        error instanceof ApiError &&
        error.status === LEGACY_EMAIL_TAKEN.status &&
        error.code === LEGACY_EMAIL_TAKEN.code
      ) {
        setIsDone(true);
      } else if (error instanceof ApiError) {
        setAlert(getAuthErrorMessage(error));
        setErrors(mapFieldErrors(error, fieldOrder));
      } else {
        setAlert(messages.apiErrors.generic);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // No automatic sign-in: the account must be confirmed from the email first.
  if (isDone) {
    return (
      <EmptyState
        action={
          <div className={styles.successActions}>
            <ButtonLink href={routes.login}>{text.login}</ButtonLink>
            <Link className={styles.link} href={routes.forgotPassword}>
              {text.registerForgotLink}
            </Link>
            <FeatureGate feature="resend-confirmation" label={text.soonBadge} whenSoon="hide">
              <ResendConfirmation email={values.email.trim()} isCentered />
            </FeatureGate>
          </div>
        }
        description={text.registerSuccessDescription}
        icon="check-c"
        isPlain
        title={text.registerSuccessTitle}
      />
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
      <h1>{text.registerTitle}</h1>
      <p>{text.registerDescription}</p>
      {alert ? <p role="alert">{alert}</p> : null}
      <Field error={errors.fullName} label={text.fullName} required>
        <Input
          autoComplete="name"
          disabled={isSubmitting}
          name="fullName"
          onChange={(event) => setValues({ ...values, fullName: event.target.value })}
          value={values.fullName}
        />
      </Field>
      <Field error={errors.email} label={text.email} required>
        <Input
          autoComplete="email"
          dir="ltr"
          disabled={isSubmitting}
          name="email"
          onChange={(event) => setValues({ ...values, email: event.target.value })}
          placeholder={placeholders.email}
          type="email"
          value={values.email}
        />
      </Field>
      <Field error={errors.phone} label={text.phone} required>
        <Input
          autoComplete="tel"
          dir="ltr"
          disabled={isSubmitting}
          name="phone"
          onChange={(event) => setValues({ ...values, phone: toLatinDigits(event.target.value) })}
          placeholder={placeholders.phone}
          type="tel"
          value={values.phone}
        />
      </Field>
      <NewPasswordField
        disabled={isSubmitting}
        error={errors.password}
        label={text.password}
        onChange={(password) => setValues({ ...values, password })}
        value={values.password}
      />
      <Field error={errors.confirmPassword} label={text.confirmPassword} required>
        <PasswordInput
          autoComplete="new-password"
          disabled={isSubmitting}
          name="confirmPassword"
          onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })}
          value={values.confirmPassword}
        />
      </Field>
      <label className={styles.consent}>
        <input
          aria-invalid={errors.terms ? true : undefined}
          checked={values.terms}
          disabled={isSubmitting}
          name="terms"
          onChange={(event) => setValues({ ...values, terms: event.target.checked })}
          type="checkbox"
        />
        {text.terms}
      </label>
      <FeatureLink
        feature="static-pages"
        href={staticPageRoute('terms')}
        label={messages.site.soon}
      >
        {text.termsLink}
      </FeatureLink>
      {errors.terms ? <p role="alert">{errors.terms}</p> : null}
      {wait.isWaiting ? (
        <p role="status">{text.retryAfter.replace('{seconds}', String(wait.remaining))}</p>
      ) : null}
      <SubmitButton
        disabled={wait.isWaiting}
        isSubmitting={isSubmitting}
        fullWidth
        onSubmit={() => void submit()}
        size="lg"
      >
        {text.register}
      </SubmitButton>
      <p className={styles.switch}>
        {text.hasAccount}{' '}
        <Link className={styles.link} href={routes.login}>
          {text.loginLink}
        </Link>
      </p>
    </form>
  );
}
