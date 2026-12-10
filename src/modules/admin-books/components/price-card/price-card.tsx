'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { changeAdminBookPrice } from '../../api/admin-book-ops-api';
import { useBookOperation } from '../../hooks/use-book-operation';
import { parseDiscount, parsePrice } from '../../lib/book-price';
import {
  isWindowChanged,
  isWindowInvalid,
  windowFromBook,
  windowToBody,
  type DiscountWindow,
} from '../../lib/discount-window';
import { DiscountWindowFields } from '../discount-window-fields';
import formStyles from '../book-form.module.css';
import styles from '../book-ops.module.css';
import type { CardProps } from '../book-ops-types';

const copy = messages.admin.bookOps;
const fields = messages.admin.bookForm.fields;

// "السعر والخصم" (design/AdmBookEdit.dc.html, the second side card): price and discount %. The frame's
// "السعر بعد الخصم" row is not drawn: the API sends no final price and the UI never computes one.
// Saving asks first and shows "قبل ← بعد"; the PATCH carries the book's rowVersion. Books.EditPrice only.
export function PriceCard({ book, disabled, onChanged }: CardProps) {
  const { show } = useToast();
  const operation = useBookOperation();
  const [price, setPrice] = useState(String(book.price));
  const [discount, setDiscount] = useState(String(book.discountPercent));
  const saved0 = windowFromBook(book);
  const [schedule, setSchedule] = useState<DiscountWindow>(saved0);
  const [isAsking, setAsking] = useState(false);
  const [isChecked, setChecked] = useState(false);
  const nextPrice = parsePrice(price);
  const nextDiscount = parseDiscount(discount);
  const isValid = nextPrice !== null && nextDiscount !== null && !isWindowInvalid(schedule);
  const isChanged =
    isValid &&
    (nextPrice !== book.price ||
      nextDiscount !== book.discountPercent ||
      isWindowChanged(schedule, saved0));

  function ask() {
    setChecked(true);

    if (isChanged) setAsking(true);
  }

  async function confirm() {
    if (nextPrice === null || nextDiscount === null) return;

    const saved = await operation.run(() =>
      changeAdminBookPrice(
        book.id,
        book.rowVersion,
        nextPrice,
        nextDiscount,
        windowToBody(schedule),
      ),
    );

    setAsking(false);

    if (!saved) return;

    show(copy.price.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
    onChanged(saved);
  }

  const before = copy.price.before;
  const after = copy.price.after;
  const lines = [
    `${copy.price.priceLine} (${before} ← ${after}): ${formatMoney(book.price)} ← ${formatMoney(nextPrice ?? book.price)}`,
    `${copy.price.discountLine} (${before} ← ${after}): ${formatNumber(book.discountPercent)}% ← ${formatNumber(nextDiscount ?? book.discountPercent)}%`,
  ];
  const stopEnter = (event: { key: string; preventDefault: () => void }) => {
    if (event.key === 'Enter') event.preventDefault();
  };

  return (
    <div className={`${formStyles.pan} ${formStyles.panT0}`}>
      <h3>{messages.admin.bookForm.sections.pricing}</h3>
      <div className={formStyles.fg}>
        <Field
          error={isChecked && nextPrice === null ? copy.price.priceInvalid : undefined}
          label={fields.price}
        >
          <Input
            disabled={disabled}
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            onKeyDown={stopEnter}
          />
        </Field>
        <Field
          error={isChecked && nextDiscount === null ? copy.price.discountInvalid : undefined}
          label={fields.discount}
        >
          <Input
            disabled={disabled}
            inputMode="decimal"
            value={discount}
            onChange={(event) => setDiscount(event.target.value)}
            onKeyDown={stopEnter}
          />
        </Field>
        <DiscountWindowFields isDisabled={disabled} value={schedule} onChange={setSchedule} />
      </div>
      <p className={styles.lockHint}>
        {copy.price.effective.replace('{percent}', formatNumber(book.effectiveDiscountPercent))}
      </p>
      {operation.error ? (
        <p className={styles.opError} role="alert">
          {operation.error}
        </p>
      ) : null}
      <div className={styles.cardActions}>
        <Button disabled={disabled} size="sm" type="button" onClick={ask}>
          {copy.price.save}
        </Button>
      </div>
      {isChecked && isValid && !isChanged ? (
        <p className={styles.lockHint}>{copy.price.unchanged}</p>
      ) : null}
      {disabled && !book.isDeleted ? <p className={styles.lockHint}>{copy.dirtyHint}</p> : null}
      <ConfirmDialog
        confirmLabel={copy.price.confirm}
        description={`${lines.join('. ')}. ${copy.price.confirmBody}`}
        open={isAsking}
        title={copy.price.confirmTitle}
        onConfirm={confirm}
        onOpenChange={setAsking}
      />
    </div>
  );
}
