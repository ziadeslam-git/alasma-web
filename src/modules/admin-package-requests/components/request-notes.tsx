'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Textarea } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { setRequestNotes } from '../api/requests-api';
import { NOTES_MAX_LENGTH } from '../lib/transitions';
import styles from './requests.module.css';

const copy = messages.admin.requestsPage.notes;

// The internal notes (at most 1000 characters). The customer never sees them. The text is only sent, never logged.
export function RequestNotes({
  initial,
  onSaved,
  requestId,
}: {
  initial: string | null;
  onSaved: () => void;
  requestId: number;
}) {
  const { show } = useToast();
  const [value, setValue] = useState(initial ?? '');
  const [isSaving, setSaving] = useState(false);
  const isTooLong = value.length > NOTES_MAX_LENGTH;

  async function save() {
    if (isTooLong) return;

    setSaving(true);

    try {
      await setRequestNotes(requestId, value.trim() || null);
      show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
      onSaved();
    } catch (cause) {
      show(getAdminErrorMessage(mapApiError(cause).messageKey), {
        closeLabel: messages.admin.toastClose,
        kind: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.notes}>
      <Field
        error={isTooLong ? copy.tooLong.replace('{max}', String(NOTES_MAX_LENGTH)) : undefined}
        hint={copy.hint}
        label={copy.label}
      >
        <Textarea value={value} onChange={(event) => setValue(event.target.value)} />
      </Field>
      <small className={styles.counter}>
        {copy.counter
          .replace('{count}', String(value.length))
          .replace('{max}', String(NOTES_MAX_LENGTH))}
      </small>
      <Button disabled={isTooLong} loading={isSaving} variant="outline" onClick={() => void save()}>
        {copy.save}
      </Button>
    </div>
  );
}
