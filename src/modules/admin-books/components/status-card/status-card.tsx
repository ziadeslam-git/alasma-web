'use client';

import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Field } from '@/shared/ui/field';
import { Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  BOOK_STATUSES,
  changeAdminBookStatus,
  type BookStatus,
} from '../../api/admin-book-ops-api';
import { useBookOperation } from '../../hooks/use-book-operation';
import formStyles from '../book-form.module.css';
import styles from '../book-ops.module.css';
import type { CardProps } from '../book-ops-types';

const copy = messages.admin.bookOps.status;
const labels: Record<string, string> = messages.admin.status.book;

export type StatusCardProps = CardProps & {
  // The category box of the frame's "النشر" card. It belongs to the book form, so the form hands it in.
  children?: ReactNode;
};

// "النشر" (design/AdmBookEdit.dc.html, the last side card): the publish switch plus the four statuses. Every change is
// its own PATCH /status with the book's rowVersion; nothing waits for the form's save button.
export function StatusCard({ book, children, disabled, onChanged }: StatusCardProps) {
  const { show } = useToast();
  const operation = useBookOperation();
  const isLocked = disabled || operation.isPending;

  async function change(status: BookStatus) {
    if (status === book.status) return;

    const saved = await operation.run(() =>
      changeAdminBookStatus(book.id, book.rowVersion, status),
    );

    if (!saved) return;

    show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
    onChanged(saved);
  }

  return (
    <div className={`${formStyles.pan} ${formStyles.panT0}`}>
      <h3>{messages.admin.bookForm.sections.publish}</h3>
      <div className={formStyles.trow}>
        <div>
          <b>{messages.admin.bookForm.fields.published}</b>
          <span className={formStyles.d} />
        </div>
        <span className={formStyles.sw}>
          <input
            aria-label={messages.admin.bookForm.fields.published}
            checked={book.status === 'Published'}
            disabled={isLocked}
            type="checkbox"
            onChange={(event) => void change(event.target.checked ? 'Published' : 'Hidden')}
          />
          <i />
        </span>
      </div>
      <div className={styles.statusSelect}>
        <Field label={copy.label}>
          <Select
            disabled={isLocked}
            value={book.status}
            onChange={(event) => void change(event.target.value as BookStatus)}
          >
            {BOOK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {labels[status] ?? status}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      {operation.error ? (
        <p className={styles.opError} role="alert">
          {operation.error}
        </p>
      ) : null}
      {disabled && !book.isDeleted ? (
        <p className={styles.lockHint}>{messages.admin.bookOps.dirtyHint}</p>
      ) : null}
      {children ? <div className={styles.statusSelect}>{children}</div> : null}
    </div>
  );
}
