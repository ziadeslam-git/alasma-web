'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { createStaff } from '../api/users-api';
import styles from './users.module.css';

const copy = messages.admin.usersPage.staff;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { email?: string; name?: string };

// POST /admin/staff: name, email and an optional phone. The staff member gets an email to set the password, so the form
// has no password field; the description tells the owner so. 409 users_email_taken is shown under the email field.
export function StaffModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const next: Errors = {};

    if (!name.trim()) next.name = copy.errors.name;
    if (!EMAIL_SHAPE.test(email.trim())) next.email = copy.errors.email;

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      await createStaff({ email: email.trim(), name: name.trim(), phone: phone.trim() || null });
      onCreated();
    } catch (cause) {
      const mapped = mapApiError(cause);
      const text = getAdminErrorMessage(mapped.messageKey);

      if (mapped.code === 'users_email_taken') setErrors({ email: text });
      else setFormError(text);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      closeLabel={copy.close}
      description={copy.description}
      open
      title={copy.title}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.staffForm} noValidate onSubmit={(event) => void submit(event)}>
        <Field error={errors.name} label={copy.name} required>
          <Input data-autofocus="" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field error={errors.email} label={copy.email} required>
          <Input
            dir="ltr"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field hint={copy.phoneHint} label={copy.phone}>
          <Input
            dir="ltr"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </Field>
        {formError ? (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        ) : null}
        <div className={styles.formActions}>
          <Button variant="outline" onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button loading={isSubmitting} type="submit">
            {copy.submit}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
