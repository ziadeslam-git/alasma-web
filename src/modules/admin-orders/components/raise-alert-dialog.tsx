'use client';

import { useId, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Select, Textarea } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import type { AdminOrderAlertType, RaiseAlertInput } from '../api/admin-order-details-api';
import styles from './raise-alert-dialog.module.css';

const copy = messages.admin.orderDetails.alert;
export const ALERT_MESSAGE_MAX = 1000;
const TYPES: readonly AdminOrderAlertType[] = [
  'PaymentMismatch',
  'SuspiciousOrder',
  'CustomerIssue',
  'Other',
];

type RaiseAlertDialogProps = {
  onOpenChange: (open: boolean) => void;
  // Rejecting (throwing) keeps the dialog open with an error; resolving closes it.
  onSubmit: (alert: RaiseAlertInput) => Promise<void>;
  open: boolean;
};

// The "رفع تنبيه للمالك" dialog. The design has no frame for it, so it uses the shared dialog look: a required type,
// a required message (at most 1000) and the two buttons. The message is plain text everywhere it is shown.
export function RaiseAlertDialog({ onOpenChange, onSubmit, open }: RaiseAlertDialogProps) {
  const [type, setType] = useState<AdminOrderAlertType | ''>('');
  const [text, setText] = useState('');
  const [isPending, setPending] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const [isTouched, setTouched] = useState(false);
  // A ref, not state: two clicks in the same tick both see the old state, but only one sees the ref set.
  const inFlight = useRef(false);
  const counterId = useId();
  const message = text.trim();

  function reset() {
    setType('');
    setText('');
    setFailed(false);
    setTouched(false);
  }

  async function submit() {
    if (inFlight.current) return;

    if (type === '' || message.length === 0) {
      setTouched(true);

      return;
    }

    inFlight.current = true;
    setPending(true);
    setFailed(false);

    try {
      await onSubmit({ message, type });
      reset();
      onOpenChange(false);
    } catch {
      setFailed(true);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next && inFlight.current) return;
    if (!next) reset();

    onOpenChange(next);
  }

  return (
    <Modal
      closeLabel={messages.admin.confirm.close}
      closeOnBackdrop={false}
      closeOnEscape={!isPending}
      description={copy.description}
      footer={
        <div className={styles.footer}>
          <Button disabled={isPending} onClick={() => handleOpenChange(false)} variant="outline">
            {copy.cancel}
          </Button>
          <Button loading={isPending} onClick={submit}>
            {copy.submit}
          </Button>
        </div>
      }
      onOpenChange={handleOpenChange}
      open={open}
      size="sm"
      title={copy.title}
    >
      <Field
        hint={isTouched && type === '' ? copy.typeRequired : undefined}
        label={copy.typeLabel}
        required
      >
        <Select
          data-autofocus=""
          disabled={isPending}
          onChange={(event) => setType(event.target.value as AdminOrderAlertType | '')}
          value={type}
        >
          <option value="">{copy.typePlaceholder}</option>
          {TYPES.map((key) => (
            <option key={key} value={key}>
              {copy.types[key]}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        hint={isTouched && message.length === 0 ? copy.messageRequired : undefined}
        label={copy.messageLabel}
        required
      >
        <Textarea
          aria-describedby={counterId}
          disabled={isPending}
          maxLength={ALERT_MESSAGE_MAX}
          onChange={(event) => setText(event.target.value)}
          placeholder={copy.messagePlaceholder}
          value={text}
        />
        <span className={styles.counter} id={counterId}>
          {copy.counter
            .replace('{count}', String(text.length))
            .replace('{max}', String(ALERT_MESSAGE_MAX))}
        </span>
      </Field>
      {hasFailed ? (
        <p className={styles.error} role="alert">
          {copy.failed}
        </p>
      ) : null}
      {isPending ? (
        <span className={styles.srOnly} role="status">
          {copy.working}
        </span>
      ) : null}
    </Modal>
  );
}
