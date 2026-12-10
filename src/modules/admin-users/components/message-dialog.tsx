'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Textarea } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { messageUser } from '../api/users-api';
import { MESSAGE_BODY_MAX, MESSAGE_SUBJECT_MAX } from '../lib/user-rules';
import styles from './users.module.css';

const copy = messages.admin.usersPage.message;

type Errors = { message?: string; subject?: string };

// POST /admin/users/{id}/message: a plain-text email to one customer. The API saves an audit row (who, when, the length,
// never the text). The text is only sent, never logged. 422 users_cannot_message and 404 stay inside the dialog.
export function MessageDialog({
  onClose,
  onSent,
  user,
}: {
  onClose: () => void;
  onSent: () => void;
  user: { id: number; name: string };
}) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const next: Errors = {};

    if (!subject.trim()) next.subject = copy.errors.subject;
    else if (subject.length > MESSAGE_SUBJECT_MAX)
      next.subject = copy.errors.subjectTooLong.replace('{max}', String(MESSAGE_SUBJECT_MAX));

    if (!body.trim()) next.message = copy.errors.message;
    else if (body.length > MESSAGE_BODY_MAX)
      next.message = copy.errors.messageTooLong.replace('{max}', String(MESSAGE_BODY_MAX));

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      await messageUser(user.id, { message: body.trim(), subject: subject.trim() });
      onSent();
    } catch (cause) {
      setFormError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      closeLabel={copy.close}
      description={user.name}
      open
      title={copy.title}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.staffForm} noValidate onSubmit={(event) => void submit(event)}>
        <Field error={errors.subject} label={copy.subject} required>
          <Input
            data-autofocus=""
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </Field>
        <Field error={errors.message} hint={copy.hint} label={copy.body} required>
          <Textarea value={body} onChange={(event) => setBody(event.target.value)} />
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
            {copy.send}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
