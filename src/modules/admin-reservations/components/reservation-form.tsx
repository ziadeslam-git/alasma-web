'use client';

import { useEffect, useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';

import { createAdminReservation, listBookOptions, type BookOption } from '../api/reservations-api';
import styles from './reservations.module.css';

const copy = messages.admin.reservationsPage;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_QUANTITY = 1000;

type Errors = { book?: string; email?: string; quantity?: string };

// The id the page's «حجز جديد» button moves the focus to.
export const BOOK_FIELD_ID = 'reservation-book';

export type ReservationFormProps = { onCreated: () => void };

// The «حجز جديد» panel of design/AdmReservations.dc.html. The API takes the customer's e-mail (the frame's customer
// select needs a customers list the page has no permission for) and sets the expiry itself, so the duration field is
// drawn inert.
export function ReservationForm({ onCreated }: ReservationFormProps) {
  const [books, setBooks] = useState<readonly BookOption[]>([]);
  const [hasBooksFailed, setBooksFailed] = useState(false);
  const [bookId, setBookId] = useState('');
  const [email, setEmail] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isActive = true;

    listBookOptions()
      .then((items) => isActive && setBooks(items))
      .catch(() => isActive && setBooksFailed(true));

    return () => {
      isActive = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const count = Number(quantity);
    const next: Errors = {};

    if (!bookId) next.book = copy.errors.book;
    if (!EMAIL_PATTERN.test(email.trim())) next.email = copy.errors.email;
    if (!Number.isInteger(count) || count < 1 || count > MAX_QUANTITY) {
      next.quantity = copy.errors.quantity;
    }

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      await createAdminReservation({
        bookId: Number(bookId),
        customerEmail: email.trim(),
        quantity: count,
      });
      setBookId('');
      setEmail('');
      setQuantity('1');
      onCreated();
    } catch (cause) {
      setFormError(getAdminErrorMessage(mapApiError(cause).messageKey));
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
          <Field
            error={errors.book ?? (hasBooksFailed ? copy.bookSearchFailed : undefined)}
            id={BOOK_FIELD_ID}
            label={copy.fields.book}
          >
            <Select value={bookId} onChange={(event) => setBookId(event.target.value)}>
              <option value="">{copy.bookPlaceholder}</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </Select>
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
        <Field label={copy.fields.days}>
          <Input disabled placeholder={copy.daysSoon} title={copy.soon} />
        </Field>
      </div>
      <p className={styles.infon}>
        <Icon name="calendar" size="sm" />
        <span>{copy.info}</span>
      </p>
      <div className={styles.formActions}>
        <button className={styles.addButton} disabled={isSubmitting} type="submit">
          <Icon name="check" size="sm" />
          {copy.submit}
        </button>
      </div>
    </form>
  );
}
