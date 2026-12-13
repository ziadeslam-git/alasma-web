'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import type { AdminBookDetails } from '../api/admin-book-form-api';
import { BOOK_STATUSES, type BookStatus } from '../api/admin-book-ops-api';
import {
  submitBookPrice,
  submitBookStatus,
  submitStockChange,
} from '../api/book-request-submit-api';
import { useBookOperation } from '../hooks/use-book-operation';
import { parseDiscount, parsePrice } from '../lib/book-price';
import { windowFromBook, windowToBody } from '../lib/discount-window';
import styles from './book-form.module.css';
import type { PanelProps } from './book-panels';
import opsStyles from './book-ops.module.css';
import { CoverDropBox } from './cover-drop-box';

const copy = messages.admin.bookForm;
const staffCopy = messages.admin.bookStaff;
const statusLabels: Record<string, string> = messages.admin.status.book;

function Card({
  book,
  disabled,
  title,
  children,
  isValid,
  send,
}: {
  book: AdminBookDetails;
  children: React.ReactNode;
  disabled: boolean;
  isValid: boolean;
  send: () => Promise<void>;
  title: string;
}) {
  const { show } = useToast();
  const operation = useBookOperation();

  async function submit() {
    const isSent = await operation.run(async () => {
      await send();

      return true;
    });

    if (isSent) show(staffCopy.sent, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  return (
    <div className={`${styles.pan} ${styles.panT0}`}>
      <h3>{title}</h3>
      <div className={styles.fg}>{children}</div>
      {operation.error ? (
        <p className={opsStyles.opError} role="alert">
          {operation.error}
        </p>
      ) : null}
      <div className={opsStyles.cardActions}>
        <Button
          disabled={disabled || book.isDeleted || !isValid || operation.isPending}
          size="sm"
          type="button"
          onClick={() => void submit()}
        >
          {staffCopy.send}
        </Button>
      </div>
    </div>
  );
}

export type StaffChangePanelsProps = PanelProps & {
  book: AdminBookDetails;
  isDirty: boolean;
  onCover: (file: File) => void;
};

// The narrow column of the edit page for publisher staff: the same changes the house makes, sent as requests. The
// cover and the section travel with the details request (the save button).
export function StaffChangePanels({
  book,
  errors,
  isDirty,
  onChange,
  onCover,
  options,
  values,
}: StaffChangePanelsProps) {
  const [price, setPrice] = useState(String(book.price));
  const [discount, setDiscount] = useState(String(book.discountPercent));
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState<NonNullable<BookStatus>>(
    book.status as NonNullable<BookStatus>,
  );
  const nextPrice = parsePrice(price);
  const nextDiscount = parseDiscount(discount);
  const delta = /^-?[0-9]+$/.test(quantity.trim()) ? Number(quantity.trim()) : 0;

  return (
    <div className={styles.side}>
      <div className={styles.pan}>
        <h3>{copy.sections.cover}</h3>
        <CoverDropBox currentUrl={book.coverImageUrl ?? undefined} onPick={onCover} />
        <div className={styles.fg}>
          <Field error={errors.categoryId} label={copy.fields.category}>
            <Select
              value={values.categoryId}
              onChange={(event) => onChange('categoryId', event.target.value)}
            >
              <option value="">{copy.choose}</option>
              {options.categories.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
      <Card
        book={book}
        disabled={isDirty}
        isValid={
          nextPrice !== null &&
          nextDiscount !== null &&
          (nextPrice !== book.price || nextDiscount !== book.discountPercent)
        }
        title={copy.sections.pricing}
        send={() =>
          submitBookPrice(
            book.id,
            book.rowVersion,
            nextPrice ?? book.price,
            nextDiscount ?? book.discountPercent,
            windowToBody(windowFromBook(book)),
          )
        }
      >
        <Field label={copy.fields.price}>
          <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </Field>
        <Field label={copy.fields.discount}>
          <Input
            inputMode="decimal"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
        </Field>
      </Card>
      <Card
        book={book}
        disabled={isDirty}
        isValid={delta !== 0 && reason.trim() !== ''}
        title={copy.sections.stock}
        send={() =>
          submitStockChange(book.id, {
            quantityDelta: delta,
            reason: reason.trim(),
            type: 'Adjustment',
          })
        }
      >
        <Field label={copy.fields.quantity}>
          <Input readOnly value={String(book.stockQuantity)} />
        </Field>
        <Field hint={staffCopy.deltaHint} label={staffCopy.delta}>
          <Input dir="ltr" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </Field>
        <Field label={staffCopy.reason}>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </Card>
      <Card
        book={book}
        disabled={isDirty}
        isValid={status !== book.status}
        title={copy.sections.publish}
        send={() => submitBookStatus(book.id, book.rowVersion, status)}
      >
        <Field label={messages.admin.bookOps.status.label}>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as NonNullable<BookStatus>)}
          >
            {BOOK_STATUSES.map((value) => (
              <option key={value} value={value ?? ''}>
                {statusLabels[value ?? ''] ?? value}
              </option>
            ))}
          </Select>
        </Field>
      </Card>
    </div>
  );
}
