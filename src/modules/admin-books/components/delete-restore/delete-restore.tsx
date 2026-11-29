'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { useToast } from '@/shared/ui/toast';

import { getAdminBook } from '../../api/admin-book-form-api';
import { deleteAdminBook, restoreAdminBook } from '../../api/admin-book-ops-api';
import { useBookOperation } from '../../hooks/use-book-operation';
import formStyles from '../book-form.module.css';
import styles from '../book-ops.module.css';
import type { CardProps } from '../book-ops-types';

const copy = messages.admin.bookOps.delete;

// The soft delete and the restore (Books.Delete). A deleted book carries a badge and a restore button; delete asks
// first. Both answer without the book (204 / { id }), so the book is read again and handed to the page.
export function DeleteRestore({ book, disabled, onChanged }: CardProps) {
  const { show } = useToast();
  const operation = useBookOperation();
  const [isAsking, setAsking] = useState(false);

  async function finish(message: string) {
    onChanged(await getAdminBook(book.id));
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  async function remove() {
    setAsking(false);
    await operation.run(async () => {
      await deleteAdminBook(book.id);
      await finish(copy.deleted);
    });
  }

  async function restore() {
    await operation.run(async () => {
      await restoreAdminBook(book.id);
      await finish(copy.restored);
    });
  }

  return (
    <div className={`${formStyles.pan} ${formStyles.panT0}`}>
      <h3>{copy.title}</h3>
      {book.isDeleted ? (
        <>
          <p>
            <span className={styles.deletedBadge}>{copy.badge}</span>
          </p>
          <p className={styles.deleteNote}>{copy.deletedNote}</p>
          <Button
            disabled={operation.isPending}
            size="sm"
            type="button"
            variant="outline"
            leadingIcon="arrow"
            onClick={() => void restore()}
          >
            {copy.restore}
          </Button>
        </>
      ) : (
        <>
          <p className={styles.deleteNote}>{copy.description}</p>
          <Button
            disabled={disabled || operation.isPending}
            size="sm"
            type="button"
            variant="outline"
            leadingIcon="trash"
            onClick={() => setAsking(true)}
          >
            {copy.button}
          </Button>
        </>
      )}
      {operation.error ? (
        <p className={styles.opError} role="alert">
          {operation.error}
        </p>
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.confirm}
        description={copy.confirmBody}
        open={isAsking}
        title={copy.confirmTitle}
        tone="danger"
        onConfirm={remove}
        onOpenChange={setAsking}
      />
    </div>
  );
}
