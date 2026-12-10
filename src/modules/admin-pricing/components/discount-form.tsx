'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import {
  changeAdminBookPrice,
  DiscountWindowFields,
  EMPTY_WINDOW,
  getAdminBook,
  isWindowChanged,
  isWindowInvalid,
  parseDiscount,
  parsePrice,
  windowFromBook,
  windowToBody,
  type AdminBookListItem,
  type DiscountWindow,
} from '@/modules/admin-books';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';

import { useOperation } from '../hooks/use-operation';
import styles from './pricing.module.css';

const copy = messages.admin.pricing;
const discountsCopy = copy.discounts;

export type DiscountFormProps = {
  book: AdminBookListItem | null;
  onCancel: () => void;
  onSaved: () => void;
};

// The side card of design/AdmDiscounts.dc.html (خصم جديد), reduced to what the API has: one book's price and discount %.
// The list item carries no rowVersion, so the confirm reads the book first and sends that rowVersion in the PATCH.
// The "بعد الخصم" figure of the frame is not drawn: the UI never computes a price.
export function DiscountForm({ book, onCancel, onSaved }: DiscountFormProps) {
  const operation = useOperation();
  const [price, setPrice] = useState(book ? String(book.price) : '');
  const [discount, setDiscount] = useState(book ? String(book.discountPercent) : '');
  // The list item has no days, so the book is read once to fill them (and to know what is saved now).
  const [saved, setSaved] = useState<DiscountWindow>(EMPTY_WINDOW);
  const [schedule, setSchedule] = useState<DiscountWindow>(EMPTY_WINDOW);
  const [isLoaded, setLoaded] = useState(false);
  const [isAsking, setAsking] = useState(false);
  const [isChecked, setChecked] = useState(false);

  const bookId = book?.id;

  useEffect(() => {
    if (bookId === undefined) return;

    let isActive = true;

    getAdminBook(bookId)
      .then((fresh) => {
        if (!isActive) return;

        const current = windowFromBook(fresh);

        setSaved(current);
        setSchedule(current);
        setLoaded(true);
      })
      .catch(() => isActive && setLoaded(true));

    return () => {
      isActive = false;
    };
  }, [bookId]);

  if (!book) {
    return (
      <div className={styles.pan}>
        <h3>{discountsCopy.title}</h3>
        <div className={styles.infon}>
          <span>{discountsCopy.note}</span>
        </div>
      </div>
    );
  }

  const nextPrice = parsePrice(price);
  const nextDiscount = parseDiscount(discount);
  const isValid = nextPrice !== null && nextDiscount !== null && !isWindowInvalid(schedule);
  const isChanged =
    isValid &&
    (nextPrice !== book.price ||
      nextDiscount !== book.discountPercent ||
      isWindowChanged(schedule, saved));

  function ask() {
    setChecked(true);

    if (isChanged) setAsking(true);
  }

  async function confirm() {
    if (!book || nextPrice === null || nextDiscount === null) return;

    const saved = await operation.run(async () => {
      const fresh = await getAdminBook(book.id);

      return changeAdminBookPrice(
        book.id,
        fresh.rowVersion,
        nextPrice,
        nextDiscount,
        windowToBody(schedule),
      );
    });

    setAsking(false);

    if (saved) onSaved();
  }

  const lines = [
    `${discountsCopy.priceLine} (${discountsCopy.before} ← ${discountsCopy.after}): ${formatMoney(book.price)} ← ${formatMoney(nextPrice ?? book.price)}`,
    `${discountsCopy.discountLine} (${discountsCopy.before} ← ${discountsCopy.after}): ${formatNumber(book.discountPercent)}% ← ${formatNumber(nextDiscount ?? book.discountPercent)}%`,
  ];

  return (
    <div className={styles.pan}>
      <h3>{book.title}</h3>
      <div className={styles.fg}>
        <Field
          error={isChecked && nextPrice === null ? discountsCopy.priceInvalid : undefined}
          label={discountsCopy.priceLabel}
        >
          <Input
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </Field>
        <Field
          error={isChecked && nextDiscount === null ? discountsCopy.discountInvalid : undefined}
          label={discountsCopy.discountLabel}
        >
          <Input
            inputMode="decimal"
            value={discount}
            onChange={(event) => setDiscount(event.target.value)}
          />
        </Field>
        <DiscountWindowFields isDisabled={!isLoaded} value={schedule} onChange={setSchedule} />
      </div>
      <div className={styles.infon}>
        <span>{discountsCopy.note}</span>
      </div>
      {operation.error ? (
        <p className={styles.error} role="alert">
          {operation.error}
        </p>
      ) : null}
      {isChecked && isValid && !isChanged ? (
        <p className={styles.hint}>{discountsCopy.unchanged}</p>
      ) : null}
      <div className={styles.cardActions}>
        <button className={styles.addButton} onClick={ask} type="button">
          {copy.save}
        </button>
        <Button onClick={onCancel} variant="outline">
          {copy.cancelEdit}
        </Button>
      </div>
      <ConfirmDialog
        confirmLabel={discountsCopy.confirm}
        description={`${lines.join('. ')}. ${discountsCopy.confirmBody}`}
        open={isAsking}
        title={discountsCopy.confirmTitle}
        onConfirm={confirm}
        onOpenChange={setAsking}
      />
    </div>
  );
}
