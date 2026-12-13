'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatDate } from '@/shared/lib/format';
import {
  ConflictDialog,
  keepMineWithFreshVersion,
  type ConflictField,
} from '@/shared/ui/admin/conflict-dialog';
import { FormBanner, useAdminForm } from '@/shared/ui/admin/form';
import { StickySaveBar, UnsavedChangesGuard } from '@/shared/ui/admin/sticky-save-bar';
import { Icon } from '@/shared/ui/icon';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import {
  createAdminBook,
  getAdminBook,
  updateAdminBook,
  type AdminBookDetails,
} from '../api/admin-book-form-api';
import type { BookOptions } from '../hooks/use-book-options';
import {
  CODE_FIELDS,
  EMPTY_BOOK_VALUES,
  buildBookFormData,
  changedKeys,
  toFormValues,
  type BookFormValues,
} from '../lib/book-form';
import { bookSchema } from '../lib/book-schema';
import listStyles from './admin-books.module.css';
import styles from './book-form.module.css';
import opsStyles from './book-ops.module.css';
import { EditSidePanels } from './book-edit-panels';
import { BasicPanel, SidePanels } from './book-panels';
import { StaffChangePanels } from './staff-change-panels';

const copy = messages.admin.bookForm;

export type BookFormProps = {
  mode: 'create' | 'edit';
  // The book as the API has it now. The page gives the form a new `key` when this changes, so the form restarts clean.
  onReload: (book: AdminBookDetails) => void;
  onSaved: (book: AdminBookDetails) => void;
  options: BookOptions;
  book?: AdminBookDetails;
  // Publisher staff: the body is sent for review instead of being applied.
  send?: (form: FormData) => Promise<void>;
};

type Conflict = { fields: ConflictField[]; latest: AdminBookDetails; mine: BookFormValues };

const CONFLICT_LABELS: Partial<Record<keyof BookFormValues, string>> = {
  authorId: copy.fields.author,
  categoryId: copy.fields.category,
  coverType: copy.fields.coverType,
  description: copy.fields.description,
  internalCode: copy.fields.internalCode,
  isbn: copy.fields.isbn,
  language: copy.fields.language,
  lowStockThreshold: copy.fields.lowStock,
  pageCount: copy.fields.pageCount,
  publishYear: copy.fields.publishYear,
  publisherId: copy.fields.publisher,
  title: copy.fields.title,
  translatorId: copy.fields.translator,
};

// A backend rule that belongs to one box (ISBN or internal code taken, a price the API refused) becomes a 400-shaped
// error, which the form already shows under that box.
function toFieldError(cause: unknown): ApiError | null {
  const mapped = mapApiError(cause);
  const field = mapped.code === undefined ? undefined : CODE_FIELDS[mapped.code];

  if (field === undefined) return null;

  return new ApiError({
    errors: { [field]: [getAdminErrorMessage(mapped.messageKey)] },
    kind: 'problem',
    status: 400,
  });
}

type NamedList = readonly { id: number; name: string }[];

function shown(key: keyof BookFormValues, value: string, options: BookOptions): string {
  const named: Partial<Record<keyof BookFormValues, NamedList>> = {
    authorId: options.authors,
    categoryId: options.categories,
    publisherId: options.publishers,
    translatorId: options.authors,
  };
  const fixed: Record<string, Record<string, string>> = {
    coverType: copy.coverTypes,
    language: copy.languages,
  };

  if (value === '') return '—';

  return (
    named[key]?.find((item) => String(item.id) === value)?.name ?? fixed[key]?.[value] ?? value
  );
}
export function BookForm({ book, mode, onReload, onSaved, options, send }: BookFormProps) {
  const isEdit = mode === 'edit';
  const coverRef = useRef<File | null>(null);
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const initialValues = useMemo(() => (book ? toFormValues(book) : EMPTY_BOOK_VALUES), [book]);
  const schema = useMemo(() => bookSchema(mode), [mode]);

  async function save(values: BookFormValues, rowVersion?: string): Promise<AdminBookDetails> {
    const form = buildBookFormData({ cover: coverRef.current, mode, rowVersion, values });

    try {
      return isEdit && book ? await updateAdminBook(book.id, form) : await createAdminBook(form);
    } catch (cause) {
      throw toFieldError(cause) ?? cause;
    }
  }

  async function openConflict(values: BookFormValues) {
    if (!book) return;

    try {
      const latest = await getAdminBook(book.id);
      const server = toFormValues(latest);
      const fields = changedKeys(values, server).map((key) => ({
        key,
        label: CONFLICT_LABELS[key] ?? key,
        server: shown(key, server[key], options),
        yours: shown(key, values[key], options),
      }));

      setConflict({ fields, latest, mine: values });
    } catch {
      // The banner already tells the user to reload; there is nothing more to compare.
    }
  }

  const form = useAdminForm<BookFormValues>({
    initialValues,
    onSubmit: async (values) => {
      if (send) {
        const body = { cover: coverRef.current, mode, rowVersion: book?.rowVersion, values };

        try {
          await send(buildBookFormData(body));
        } catch (cause) {
          throw toFieldError(cause) ?? cause;
        }

        return;
      }

      try {
        onSaved(await save(values, book?.rowVersion));
      } catch (cause) {
        if (isEdit && mapApiError(cause).kind === 'conflict') await openConflict(values);

        throw cause;
      }
    },
    schema,
  });

  const { errors, setValue, values } = form;
  const title = book ? copy.editTitle.replace('{title}', book.title) : copy.createTitle;
  const subtitle = book
    ? copy.lastEdit.replace('{date}', formatDate(book.updatedAt ?? book.createdAt))
    : copy.createSubtitle;

  const handleCover = (file: File) => {
    coverRef.current = file;
    setValue('coverKey', `${file.name}:${file.size}`);
  };

  const handleRevert = () => {
    coverRef.current = null;
    form.reset();
  };

  return (
    <form noValidate onSubmit={form.handleSubmit}>
      <header className={listStyles.head}>
        <div>
          <h1 className={listStyles.title}>{title}</h1>
          <p className={listStyles.subtitle}>{subtitle}</p>
          {book?.isDeleted ? (
            <span className={opsStyles.deletedBadge}>{messages.admin.bookOps.delete.badge}</span>
          ) : null}
        </div>
        <div className={listStyles.actionsRow}>
          {book ? (
            <Link className={listStyles.exportButton} href={`/books/${book.slug}`}>
              <Icon name="eye" size="sm" />
              {copy.preview}
            </Link>
          ) : null}
          <button className={listStyles.addButton} disabled={form.isSubmitting} type="submit">
            <SaveIcon isBusy={form.isSubmitting} />
            {send ? messages.admin.bookStaff.send : copy.save}
          </button>
        </div>
      </header>
      <div className={styles.banner}>
        <FormBanner message={form.formError} />
      </div>
      <div className={styles.two}>
        <BasicPanel
          errors={errors}
          isEdit={isEdit}
          options={options}
          values={values}
          onChange={setValue}
        />
        {book && send ? (
          <StaffChangePanels
            book={book}
            errors={errors}
            isDirty={form.isDirty}
            isEdit
            options={options}
            values={values}
            onChange={setValue}
            onCover={handleCover}
          />
        ) : book ? (
          <EditSidePanels
            book={book}
            errors={errors}
            isDirty={form.isDirty}
            isEdit
            options={options}
            values={values}
            onBookChanged={onReload}
            onChange={setValue}
            onCover={handleCover}
          />
        ) : (
          <SidePanels
            errors={errors}
            isEdit={false}
            options={options}
            values={values}
            onChange={setValue}
            onCover={handleCover}
          />
        )}
      </div>
      <StickySaveBar
        isDirty={form.isDirty}
        isSaving={form.isSubmitting}
        onRevert={handleRevert}
        onSave={() => void form.handleSubmit()}
      />
      <UnsavedChangesGuard isDirty={form.isDirty} />
      <ConflictDialog
        fields={conflict?.fields ?? []}
        open={conflict !== null}
        onKeepMine={() => {
          if (!conflict || !book) return;

          return keepMineWithFreshVersion(
            () => getAdminBook(book.id),
            async (rowVersion) => onSaved(await save(conflict.mine, rowVersion)),
          );
        }}
        onLoadServer={() => {
          if (conflict) onReload(conflict.latest);
        }}
        onOpenChange={(open) => {
          if (!open) setConflict(null);
        }}
      />
    </form>
  );
}
