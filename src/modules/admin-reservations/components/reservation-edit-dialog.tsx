'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { updateAdminReservation, type AdminReservation } from '../api/reservations-api';
import { reservationErrorMessage } from '../lib/reservation-errors';
import { isQuantity, parseDuration } from '../lib/reservation-fields';
import styles from './reservations.module.css';

const copy = messages.admin.reservationsPage;

export type ReservationEditDialogProps = {
  reservation: AdminReservation;
  onClose: () => void;
  onSaved: () => void;
};

// PUT /admin/reservations/{id}: the quantity and an optional new duration in days. 404, 409 (stock) and 422 (not active)
// are shown in the dialog, which stays open so the owner can correct the number.
export function ReservationEditDialog({
  reservation,
  onClose,
  onSaved,
}: ReservationEditDialogProps) {
  const [quantity, setQuantity] = useState(String(reservation.quantity));
  const [days, setDays] = useState('');
  const [errors, setErrors] = useState<{ days?: string; quantity?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const count = Number(quantity);
    const duration = parseDuration(days);
    const next: { days?: string; quantity?: string } = {};

    if (!isQuantity(count)) next.quantity = copy.errors.quantity;
    if (duration === null) next.days = copy.errors.days;

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      await updateAdminReservation(reservation.id, { durationDays: duration, quantity: count });
      onSaved();
    } catch (cause) {
      setFormError(reservationErrorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      closeLabel={copy.editDialog.close}
      description={reservation.bookTitle}
      open
      title={copy.editDialog.title}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.dialogForm} noValidate onSubmit={(event) => void submit(event)}>
        <Field error={errors.quantity} label={copy.fields.quantity}>
          <Input
            data-autofocus=""
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </Field>
        <Field
          error={errors.days}
          hint={`${copy.editDialog.currentExpiry.replace('{date}', formatDate(reservation.expiresAt))} ${copy.editDialog.daysHint}`}
          label={copy.fields.days}
        >
          <Input
            inputMode="numeric"
            value={days}
            onChange={(event) => setDays(event.target.value)}
          />
        </Field>
        {formError ? (
          <p className={styles.error} role="alert">
            {formError}
          </p>
        ) : null}
        <div className={styles.dialogActions}>
          <Button variant="outline" onClick={onClose}>
            {copy.editDialog.cancel}
          </Button>
          <Button loading={isSubmitting} type="submit">
            {copy.editDialog.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
