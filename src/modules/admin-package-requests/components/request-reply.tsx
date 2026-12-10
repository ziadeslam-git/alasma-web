'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Textarea } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { replyToRequest } from '../api/requests-api';
import { REPLY_MAX_LENGTH } from '../lib/transitions';
import styles from './requests.module.css';

const copy = messages.admin.requestsPage.reply;

// A reply emailed to the author (at most 2000 characters). It is recorded by the API in the audit log. The text is only
// sent, never logged, and the box empties after a successful send.
export function RequestReply({ requestId }: { requestId: number }) {
  const { show } = useToast();
  const [value, setValue] = useState('');
  const [isSending, setSending] = useState(false);
  const isTooLong = value.length > REPLY_MAX_LENGTH;
  const isEmpty = value.trim() === '';

  async function send() {
    if (isTooLong || isEmpty) return;

    setSending(true);

    try {
      await replyToRequest(requestId, value.trim());
      setValue('');
      show(copy.sent, { closeLabel: messages.admin.toastClose, kind: 'success' });
    } catch (cause) {
      show(getAdminErrorMessage(mapApiError(cause).messageKey), {
        closeLabel: messages.admin.toastClose,
        kind: 'error',
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={styles.notes}>
      <Field
        error={isTooLong ? copy.tooLong.replace('{max}', String(REPLY_MAX_LENGTH)) : undefined}
        hint={copy.hint}
        label={copy.label}
      >
        <Textarea value={value} onChange={(event) => setValue(event.target.value)} />
      </Field>
      <small className={styles.counter}>
        {copy.counter
          .replace('{count}', String(value.length))
          .replace('{max}', String(REPLY_MAX_LENGTH))}
      </small>
      <Button disabled={isTooLong || isEmpty} loading={isSending} onClick={() => void send()}>
        {copy.send}
      </Button>
    </div>
  );
}
