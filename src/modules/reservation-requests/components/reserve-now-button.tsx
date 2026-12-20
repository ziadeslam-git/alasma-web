'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';
import { FeatureGate } from '@/shared/ui/soon';

import { createReservationRequest } from '../api/reservation-requests-api';
import styles from './reserve-now-button.module.css';

export type ReserveNowButtonProps = {
  bookId: number;
  className?: string;
  title: string;
};

// A simple shape check; the API has the final say (400 for a malformed body).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 254;
const PHONE_MAX_LENGTH = 30;
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 20;
const CONFLICT_STATUS = 409;
const IN_STOCK_STATUS = 422;

// «احجز الآن» on an out-of-stock book: a small form (guests allowed) that asks for a copy. The whole button is hidden
// when the backend flag Catalog.BookRequests is off. The shop emails the customer when the book is back.
export function ReserveNowButton({ bookId, className, title }: ReserveNowButtonProps) {
  const text = messages.reservationRequests;
  const { user } = useAuth();
  const [isOpen, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');
  const [isPending, setPending] = useState(false);
  const [isDone, setDone] = useState(false);

  function open() {
    // A signed-in customer starts with their own details; they can still change them.
    setName((current) => current || user?.fullName || '');
    setEmail((current) => current || user?.email || '');
    setPhone((current) => current || user?.phone || '');
    setError('');
    setOpen(true);
  }

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (isPending) return;
    const count = Number(quantity);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length > NAME_MAX_LENGTH) return setError(text.errors.name);
    if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > EMAIL_MAX_LENGTH)
      return setError(text.errors.email);
    if (!Number.isInteger(count) || count < MIN_QUANTITY || count > MAX_QUANTITY)
      return setError(text.errors.quantity);

    setError('');
    setPending(true);
    try {
      await createReservationRequest(bookId, {
        email: trimmedEmail,
        name: trimmedName,
        phone: phone.trim(),
        quantity: count,
      });
      setDone(true);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === CONFLICT_STATUS)
        setError(text.errors.exists);
      else if (cause instanceof ApiError && cause.status === IN_STOCK_STATUS)
        setError(text.errors.inStock);
      else setError(cause instanceof ApiError ? getApiErrorMessage(cause) : text.errors.generic);
    } finally {
      setPending(false);
    }
  }

  return (
    <FeatureGate feature="book-reservation-request" label={messages.site.soon} whenSoon="hide">
      <button className={className} onClick={open} type="button">
        <Icon name="bookmark" size="sm" />
        <span>{text.reserveNow}</span>
      </button>
      <Modal
        closeLabel={text.close}
        description={title}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setDone(false);
        }}
        open={isOpen}
        title={text.title}
      >
        {isDone ? (
          <p className={styles.success} role="status">
            {text.success.replace('{title}', title)}
          </p>
        ) : (
          <form className={styles.form} noValidate onSubmit={(event) => void submit(event)}>
            <Field label={text.name} required>
              <Input
                autoComplete="name"
                data-autofocus
                maxLength={NAME_MAX_LENGTH}
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </Field>
            <Field label={text.email} required>
              <Input
                autoComplete="email"
                dir="ltr"
                inputMode="email"
                maxLength={EMAIL_MAX_LENGTH}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                value={email}
              />
            </Field>
            <Field hint={text.phoneHint} label={text.phone}>
              <Input
                autoComplete="tel"
                dir="ltr"
                inputMode="tel"
                maxLength={PHONE_MAX_LENGTH}
                onChange={(event) => setPhone(event.target.value)}
                type="tel"
                value={phone}
              />
            </Field>
            <Field label={text.quantity} required>
              <Input
                inputMode="numeric"
                max={MAX_QUANTITY}
                min={MIN_QUANTITY}
                onChange={(event) => setQuantity(event.target.value)}
                type="number"
                value={quantity}
              />
            </Field>
            <p className={styles.note}>{text.note}</p>
            {error ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
            <div className={styles.actions}>
              <Button loading={isPending} onClick={() => void submit()}>
                {isPending ? text.submitting : text.submit}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </FeatureGate>
  );
}
