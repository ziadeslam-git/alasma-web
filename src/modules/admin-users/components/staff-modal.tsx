'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { isEgyptianMobile, toLatinDigits } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { createStaff } from '../api/users-api';
import styles from './users.module.css';

const copy = messages.admin.usersPage.staff;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { email?: string; name?: string; phone?: string };
type Failure = { reference?: string; text: string };
const FIELDS = ['name', 'email', 'phone'] as const;

// POST /admin/staff: name, email and an optional phone. The staff member gets an email to set the password, so the form
// has no password field; the description tells the owner so. 409 users_email_taken (also a customer's address) is shown
// under the email field, a 400 under each field it names, and a server failure with its correlation id.
export function StaffModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const next: Errors = {};

    if (name.trim().length < 2 || name.trim().length > 150) next.name = copy.errors.name;
    if (!EMAIL_SHAPE.test(email.trim())) next.email = copy.errors.email;

    if (phone.trim() && !isEgyptianMobile(phone)) next.phone = copy.errors.phone;

    setErrors(next);
    setFailure(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      await createStaff({
        email: email.trim(),
        name: name.trim(),
        phone: toLatinDigits(phone).trim() || null,
      });
      onCreated();
    } catch (cause) {
      const mapped = mapApiError(cause);
      // The API's own field texts are not Arabic, so each field it names gets this form's text.
      const refused = FIELDS.filter((field) => field in mapped.fieldErrors);

      if (mapped.code === 'users_email_taken') setErrors({ email: copy.errors.emailTaken });
      else if (refused.length > 0) {
        setErrors(Object.fromEntries(refused.map((field) => [field, copy.errors[field]])));
      } else {
        setFailure({
          reference: mapped.kind === 'server' ? mapped.correlationId : undefined,
          text: getAdminErrorMessage(mapped.messageKey),
        });
      }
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
        <Field error={errors.phone} hint={copy.phoneHint} label={copy.phone}>
          <Input
            dir="ltr"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </Field>
        {failure ? (
          <p className={styles.formError} role="alert">
            {failure.text}
            {failure.reference ? (
              <>
                {' '}
                {copy.reference}: <bdi dir="ltr">{failure.reference}</bdi>
              </>
            ) : null}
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
