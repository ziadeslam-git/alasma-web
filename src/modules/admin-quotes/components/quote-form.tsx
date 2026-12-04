'use client';

import { useEffect, useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input, Select, Textarea } from '@/shared/ui/input';

import {
  createAdminQuote,
  listBookOptions,
  QUOTE_TEXT_MAX,
  updateAdminQuote,
  type AdminQuote,
  type BookOption,
} from '../api/quotes-api';
import styles from './quotes.module.css';

const copy = messages.admin.quotesPage;

// The id the page's «اقتباس جديد» button moves the focus to.
export const TEXT_FIELD_ID = 'quote-text';

export type QuoteFormProps = {
  // The quote being edited, or null for a new one. The page re-keys the form when this changes.
  editing: AdminQuote | null;
  onCancelEdit: () => void;
  onSaved: (kind: 'created' | 'updated') => void;
};

// The «اقتباس جديد» panel of design/AdmQuotes.dc.html: the book, the text and the page number. The API has no page
// number, so that field is drawn inert; the visibility box is the API's `isActive` (the frame has no way to hide a
// quote). Editing fills the same panel and sends PUT with the author and the display date the quote already has.
export function QuoteForm({ editing, onCancelEdit, onSaved }: QuoteFormProps) {
  const [books, setBooks] = useState<readonly BookOption[]>([]);
  const [hasBooksFailed, setBooksFailed] = useState(false);
  const [bookId, setBookId] = useState(editing?.bookId ? String(editing.bookId) : '');
  const [text, setText] = useState(editing?.text ?? '');
  const [isVisible, setVisible] = useState(editing?.isActive ?? true);
  const [textError, setTextError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  const isEditing = editing !== null;

  useEffect(() => {
    let isActive = true;

    listBookOptions()
      .then((items) => {
        if (!isActive) return;
        setBooks(items);
        // The frame's select has no empty choice: a new quote starts on the first book.
        setBookId((current) => (current || isEditing ? current : String(items[0]?.id ?? '')));
      })
      .catch(() => isActive && setBooksFailed(true));

    return () => {
      isActive = false;
    };
  }, [isEditing]);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const value = text.trim();
    const error = !value
      ? copy.errors.text
      : value.length > QUOTE_TEXT_MAX
        ? copy.errors.textTooLong
        : null;

    setTextError(error);
    setFormError(null);

    if (error) return;

    setSubmitting(true);

    try {
      const body = {
        authorId: editing?.authorId ?? null,
        bookId: bookId ? Number(bookId) : null,
        displayDate: editing?.displayDate ?? null,
        isActive: isVisible,
        text: value,
      };

      if (editing) await updateAdminQuote(editing.id, body);
      else await createAdminQuote(body);

      onSaved(editing ? 'updated' : 'created');
    } catch (cause) {
      setFormError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setSubmitting(false);
    }
  }

  // A quote whose book is not on the first page of options still shows its own book in the select.
  const hasOwnBook = editing?.bookId && !books.some((book) => book.id === editing.bookId);

  return (
    <form className={styles.panel} noValidate onSubmit={(event) => void submit(event)}>
      <h2>{editing ? copy.editTitle : copy.formTitle}</h2>
      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field
            error={hasBooksFailed ? copy.bookSearchFailed : undefined}
            label={copy.fields.book}
          >
            <Select value={bookId} onChange={(event) => setBookId(event.target.value)}>
              {editing && !editing.bookId ? <option value="">{copy.noBook}</option> : null}
              {hasOwnBook && editing?.bookId ? (
                <option value={editing.bookId}>{editing.bookTitle}</option>
              ) : null}
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={textError ?? undefined} id={TEXT_FIELD_ID} label={copy.fields.text}>
            <Textarea value={text} onChange={(event) => setText(event.target.value)} />
          </Field>
        </div>
        <div className={styles.full}>
          <Field label={copy.fields.page}>
            <Input disabled placeholder={copy.soon} title={copy.soon} />
          </Field>
        </div>
        <label className={`${styles.checkRow} ${styles.full}`}>
          <input
            checked={isVisible}
            className={styles.checkbox}
            type="checkbox"
            onChange={(event) => setVisible(event.target.checked)}
          />
          {copy.fields.visible}
        </label>
      </div>
      <div className={styles.formActions}>
        <button className={styles.addButton} disabled={isSubmitting} type="submit">
          <Icon name="check" size="sm" />
          {copy.submit}
        </button>
        {editing ? (
          <button className={styles.ghostButton} type="button" onClick={onCancelEdit}>
            {copy.cancelEdit}
          </button>
        ) : null}
      </div>
    </form>
  );
}
