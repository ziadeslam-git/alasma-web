'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { createPublisherStaff, setStaffPublishers } from '../api/publisher-staff-api';
import { PublisherPicker } from './publisher-picker';
import styles from './users.module.css';

const staff = messages.admin.usersPage.staff;
const copy = messages.admin.teamPage.publishers;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PICKER_ID = 'publisher-staff-publishers';

type Errors = { email?: string; name?: string; publishers?: string };

export type PublisherStaffModalProps = {
  onClose: () => void;
  onDone: () => void;
  // Set to edit the publishers of an existing account; missing = create a new one.
  existing?: { id: number; name: string; publisherIds: number[] };
};

// Create (POST /admin/publisher-staff) or relink (PUT .../{id}/publishers) one staff member. The new account gets an
// email to set the password, so the form has no password field. 409 users_email_taken shows under the email field; the
// 422 answers (publisher not found, house publisher) and any other failure show above the buttons.
export function PublisherStaffModal({ existing, onClose, onDone }: PublisherStaffModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [publisherIds, setPublisherIds] = useState<string[]>(
    existing?.publisherIds.map(String) ?? [],
  );
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const next: Errors = {};

    if (!existing && !name.trim()) next.name = staff.errors.name;
    if (!existing && !EMAIL_SHAPE.test(email.trim())) next.email = staff.errors.email;
    if (publisherIds.length === 0) next.publishers = copy.errors.publishers;

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    const ids = publisherIds.map(Number);

    try {
      if (existing) await setStaffPublishers(existing.id, ids);
      else
        await createPublisherStaff({
          email: email.trim(),
          name: name.trim(),
          phone: phone.trim() || null,
          publisherIds: ids,
        });
      onDone();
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
      closeLabel={staff.close}
      description={existing ? undefined : copy.createDescription}
      open
      title={existing ? copy.linkTitle.replace('{name}', existing.name) : copy.createTitle}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.staffForm} noValidate onSubmit={(event) => void submit(event)}>
        {existing ? null : (
          <>
            <Field error={errors.name} label={staff.name} required>
              <Input
                data-autofocus=""
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <Field error={errors.email} label={staff.email} required>
              <Input
                dir="ltr"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field hint={staff.phoneHint} label={staff.phone}>
              <Input
                dir="ltr"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </Field>
          </>
        )}
        <Field
          error={errors.publishers}
          hint={copy.picker.hint}
          id={PICKER_ID}
          label={copy.picker.label}
          required
        >
          <PublisherPicker id={PICKER_ID} value={publisherIds} onChange={setPublisherIds} />
        </Field>
        {formError ? (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        ) : null}
        <div className={styles.formActions}>
          <Button variant="outline" onClick={onClose}>
            {staff.cancel}
          </Button>
          <Button loading={isSubmitting} type="submit">
            {existing ? copy.saveLinks : staff.submit}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
