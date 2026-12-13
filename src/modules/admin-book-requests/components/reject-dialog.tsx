'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Textarea } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { rejectBookRequest } from '../api/book-requests-api';
import styles from './book-requests.module.css';

const copy = messages.admin.bookRequestsPage.rejectDialog;
export const REASON_MAX = 500;

// The reason is required (1 to 500 characters) and is shown to the staff member.
export function RejectDialog({
  onClose,
  onDone,
  target,
}: {
  onClose: () => void;
  onDone: () => void;
  target: { id: number; title: string };
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const text = reason.trim();

    if (!text) {
      setError(copy.required);

      return;
    }

    setError(undefined);
    setFormError(null);
    setBusy(true);

    try {
      await rejectBookRequest(target.id, text);
      onDone();
    } catch (cause) {
      setFormError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      closeLabel={messages.admin.bookRequestsPage.details.close}
      open
      title={copy.title.replace('{title}', target.title)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.details} noValidate onSubmit={(event) => void submit(event)}>
        <Field error={error} hint={copy.hint} label={copy.label} required>
          <Textarea
            data-autofocus=""
            maxLength={REASON_MAX}
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </Field>
        <small className={styles.counter}>
          {formatNumber(reason.length)} / {formatNumber(REASON_MAX)}
        </small>
        {formError ? (
          <p className={styles.formError} role="alert">
            {formError}
          </p>
        ) : null}
        <div className={styles.moveButtons}>
          <Button variant="outline" onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button loading={isBusy} type="submit">
            {copy.confirm}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
