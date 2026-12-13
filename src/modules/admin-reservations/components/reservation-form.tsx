'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker } from '@/modules/admin-books';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import { createAdminReservation } from '../api/reservations-api';
import { isQuantity, parseDuration } from '../lib/reservation-fields';
import { reservationErrorMessage } from '../lib/reservation-errors';
import styles from './reservations.module.css';

const copy = messages.admin.reservationsPage;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = { book?: string; days?: string; email?: string; quantity?: string };

// The id the page's «حجز جديد» button moves the focus to.
export const BOOK_FIELD_ID = 'reservation-book';

export type ReservationFormProps = { onCreated: () => void };

// The «حجز جديد» panel of design/AdmReservations.dc.html. The API takes the customer's e-mail (the frame's customer
// select needs a customers list the page has no permission for); the duration is optional, the store setting applies
// without it.
export function ReservationForm({ onCreated }: ReservationFormProps) {
  const [bookId, setBookId] = useState('');
  const [email, setEmail] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [days, setDays] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const count = Number(quantity);
    const next: Errors = {};

    if (!bookId) next.book = copy.errors.book;
    if (!EMAIL_PATTERN.test(email.trim())) next.email = copy.errors.email;
    if (!isQuantity(count)) next.quantity = copy.errors.quantity;

    const duration = parseDuration(days);

    if (duration === null) next.days = copy.errors.days;

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      await createAdminReservation({
        bookId: Number(bookId),
        customerEmail: email.trim(),
        durationDays: duration,
        quantity: count,
      });
      setBookId('');
      setEmail('');
      setQuantity('1');
      setDays('');
      onCreated();
    } catch (cause) {
      setFormError(reservationErrorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.panel} noValidate onSubmit={(event) => void submit(event)}>
      <h2>{copy.formTitle}</h2>
      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field error={errors.book} id={BOOK_FIELD_ID} label={copy.fields.book}>
            <BookOptionPicker
              emptyLabel={copy.bookPlaceholder}
              value={bookId}
              onChange={setBookId}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={errors.email} label={copy.fields.customer}>
            <Input
              dir="ltr"
              inputMode="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
        </div>
        <Field error={errors.quantity} label={copy.fields.quantity}>
          <Input
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </Field>
        <Field error={errors.days} hint={copy.daysHint} label={copy.fields.days}>
          <Input
            inputMode="numeric"
            value={days}
            onChange={(event) => setDays(event.target.value)}
          />
        </Field>
      </div>
      <p className={styles.infon}>
        <Icon name="calendar" size="sm" />
        <span>{copy.info}</span>
      </p>
      <div className={styles.formActions}>
        <button className={styles.addButton} disabled={isSubmitting} type="submit">
          <SaveIcon isBusy={isSubmitting} />
          {copy.submit}
        </button>
      </div>
    </form>
  );
}
