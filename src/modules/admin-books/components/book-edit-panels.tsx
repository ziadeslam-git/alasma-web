'use client';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { Field } from '@/shared/ui/field';
import { Input, Select } from '@/shared/ui/input';

import { BookStockActions } from '@/modules/admin-stock';

import { getAdminBook, type AdminBookDetails } from '../api/admin-book-form-api';
import styles from './book-form.module.css';
import type { PanelProps } from './book-panels';
import { CoverDropBox } from './cover-drop-box';
import { DeleteRestore } from './delete-restore/delete-restore';
import { ImagesManager } from './images-manager/images-manager';
import { PriceCard } from './price-card/price-card';
import { StatusCard } from './status-card/status-card';

const copy = messages.admin.bookForm;

export type EditSidePanelsProps = PanelProps & {
  book: AdminBookDetails;
  // True while the form has unsaved edits: an operation answers with a new rowVersion and the form restarts from it,
  // so the operation cards wait for the save (or the revert) instead of throwing the edits away.
  isDirty: boolean;
  onBookChanged: (book: AdminBookDetails) => void;
  onCover: (file: File) => void;
};

// The narrow column of the edit page: cover, gallery, price, stock (the number is the server's; changing it is an
// adjustment movement, Books.ManageStock), publish, delete. Each card
// that changes the book on its own is hidden when the user lacks its permission (Books.EditPrice, Books.Delete).
export function EditSidePanels({
  book,
  errors,
  isDirty,
  onBookChanged,
  onCover,
  options,
  onChange,
  values,
}: EditSidePanelsProps) {
  const canPrice = useCan(ADMIN_PERMISSIONS.booksEditPrice);
  const canDelete = useCan(ADMIN_PERMISSIONS.booksDelete);
  const isLocked = isDirty || book.isDeleted;
  const card = { book, disabled: isLocked, onChanged: onBookChanged };

  // An adjustment changes the stock and the rowVersion on the server: read the book again, never add it up here.
  async function reloadBook() {
    onBookChanged(await getAdminBook(book.id));
  }

  return (
    <div className={styles.side}>
      <div className={styles.pan}>
        <h3>{copy.sections.cover}</h3>
        <CoverDropBox currentUrl={book.coverImageUrl ?? undefined} onPick={onCover} />
      </div>
      <ImagesManager {...card} />
      {canPrice ? <PriceCard {...card} /> : null}
      <div className={`${styles.pan} ${styles.panT0}`}>
        <h3>{copy.sections.stock}</h3>
        <div className={styles.fg}>
          <Field label={copy.fields.quantity}>
            <Input className={styles.stockValue} readOnly value={String(book.stockQuantity)} />
          </Field>
          <Field error={errors.lowStockThreshold} label={copy.fields.lowStock}>
            <Input
              inputMode="numeric"
              value={values.lowStockThreshold}
              onChange={(event) => onChange('lowStockThreshold', event.target.value)}
            />
          </Field>
        </div>
        <BookStockActions
          book={book}
          disabled={isLocked}
          isDeleted={book.isDeleted}
          onAdjusted={() => void reloadBook()}
        />
      </div>
      <StatusCard {...card}>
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
      </StatusCard>
      {canDelete ? <DeleteRestore {...card} disabled={isDirty} /> : null}
    </div>
  );
}
