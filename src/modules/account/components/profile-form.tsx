'use client';

import { useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { focusFirstInvalid, mapFieldErrors, validateProfile } from '@/modules/auth-screens';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { toLatinDigits } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';

import { updateProfile } from '../api/profile-api';
import { joinName, toNameParts } from '../lib/name-parts';
import styles from './profile.module.css';
import { SoonProfileFields } from './soon-profile-fields';

const fieldOrder = ['firstName', 'lastName', 'phone'] as const;

// PUT /me with the fields the API allows: first name, last name (sent with their join as `name`) and phone. The language is sent back unchanged (the English switch is
// not live); the email has its own form. The answer replaces the signed-in user, so the header shows the new name.
export function ProfileForm() {
  const text = messages.account;
  const { setUser, user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({
    ...(user ? toNameParts(user) : { firstName: '', lastName: '' }),
    phone: user?.phone ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [alert, setAlert] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    return null;
  }

  const change = (field: keyof typeof values, value: string) => {
    setValues({ ...values, [field]: value });
    setIsSaved(false);
  };

  const reset = () => {
    setValues({ ...toNameParts(user), phone: user.phone ?? '' });
    setErrors({});
    setAlert('');
    setIsSaved(false);
  };

  const submit = async () => {
    if (isSubmitting) {
      return;
    }

    const fullName = joinName(values);
    const checked = validateProfile({ fullName, phone: values.phone }, messages.auth);
    const found = {
      firstName: values.firstName.trim() === '' ? messages.auth.required : checked.fullName,
      phone: checked.phone,
    };

    setErrors(found);

    if (focusFirstInvalid(formRef.current, fieldOrder, found)) {
      return;
    }

    setAlert('');
    setIsSaved(false);
    setIsSubmitting(true);

    try {
      const phone = values.phone.trim();
      const saved = await updateProfile({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim() || null,
        name: fullName,
        phone: phone || null,
        preferredLanguage: user.preferredLanguage,
      });
      setUser(saved);
      setValues({ ...toNameParts(saved), phone: saved.phone ?? '' });
      setIsSaved(true);
    } catch (error) {
      if (error instanceof ApiError) {
        const fields = mapFieldErrors(error, ['name', 'firstName', 'lastName', 'phone']);
        const serverErrors = {
          firstName: fields.firstName ?? fields.name,
          lastName: fields.lastName,
          phone: fields.phone,
        };

        setErrors(serverErrors);
        setAlert(getApiErrorMessage(error));
        focusFirstInvalid(formRef.current, fieldOrder, serverErrors);
      } else {
        setAlert(messages.apiErrors.generic);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="profile-section" className={styles.card}>
      <h2 id="profile-section">{text.profileSection}</h2>
      <form
        className={`${styles.form} ${styles.formGrid}`}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        ref={formRef}
      >
        <Field error={errors.firstName} label={text.firstName}>
          <Input
            aria-required="true"
            autoComplete="given-name"
            disabled={isSubmitting}
            name="firstName"
            onChange={(event) => change('firstName', event.target.value)}
            value={values.firstName}
          />
        </Field>
        <Field error={errors.lastName} label={text.lastName}>
          <Input
            autoComplete="family-name"
            disabled={isSubmitting}
            name="lastName"
            onChange={(event) => change('lastName', event.target.value)}
            value={values.lastName}
          />
        </Field>
        <Field hint={text.emailHint} label={text.email}>
          <Input dir="ltr" name="email" readOnly value={user.email} />
        </Field>
        <Field error={errors.phone} hint={text.phoneHint} label={text.phone}>
          <Input
            autoComplete="tel"
            dir="ltr"
            disabled={isSubmitting}
            inputMode="tel"
            name="phone"
            onChange={(event) => change('phone', toLatinDigits(event.target.value))}
            type="tel"
            value={values.phone}
          />
        </Field>
        <SoonProfileFields />
        <div className={styles.actions}>
          <Button
            className={`${styles.action} ${styles.actionOutline}`}
            disabled={isSubmitting}
            onClick={reset}
            variant="outline"
          >
            {text.undoChanges}
          </Button>
          <Button
            className={`${styles.action} ${styles.actionPrimary}`}
            leadingIcon="check"
            loading={isSubmitting}
            onClick={() => void submit()}
          >
            {text.save}
          </Button>
        </div>
        <p
          className={alert ? `${styles.status} ${styles.statusError}` : styles.status}
          role={alert ? 'alert' : 'status'}
        >
          {alert || (isSaved ? text.saved : '')}
        </p>
      </form>
    </section>
  );
}
