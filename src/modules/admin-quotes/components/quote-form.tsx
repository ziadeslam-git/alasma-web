'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker } from '@/modules/admin-books';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Field } from '@/shared/ui/field';
import { Input, Textarea } from '@/shared/ui/input';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import {
  createAdminQuote,
  QUOTE_TEXT_MAX,
  updateAdminQuote,
  type AdminQuote,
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

// The «اقتباس جديد» panel of design/AdmQuotes.dc.html: the book, the text and the page number (optional, a whole number
// from 1 up; empty clears it). The visibility box is the API's `isActive` (the frame has no way to hide a
// quote). Editing fills the same panel and sends PUT with the author and the display date the quote already has.
export function QuoteForm({ editing, onCancelEdit, onSaved }: QuoteFormProps) {
  const [bookId, setBookId] = useState(editing?.bookId ? String(editing.bookId) : '');
  const [text, setText] = useState(editing?.text ?? '');
  const [isVisible, setVisible] = useState(editing?.isActive ?? true);
  const [page, setPage] = useState(editing?.pageNumber ? String(editing.pageNumber) : '');
  const [pageError, setPageError] = useState<string | null>(null);
  const [textError, setTextError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  const isEditing = editing !== null;

  async function submit(event: FormEvent) {
    event.preventDefault();

    const value = text.trim();
    const error = !value
      ? copy.errors.text
      : value.length > QUOTE_TEXT_MAX
        ? copy.errors.textTooLong
        : null;

    const pageValue = page.trim();
    const pageNumber = pageValue === '' ? null : Number(pageValue);
    const pageProblem =
      pageNumber !== null && (!Number.isInteger(pageNumber) || pageNumber < 1)
        ? copy.errors.pageNumber
        : null;

    setTextError(error);
    setPageError(pageProblem);
    setFormError(null);

    if (error || pageProblem) return;

    setSubmitting(true);

    try {
      const body = {
        authorId: editing?.authorId ?? null,
        bookId: bookId ? Number(bookId) : null,
        displayDate: editing?.displayDate ?? null,
        isActive: isVisible,
        pageNumber,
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
          <Field label={copy.fields.book}>
            {/* The frame's select has no empty choice: a new quote starts on the first book. */}
            <BookOptionPicker
              emptyLabel={editing && !editing.bookId ? copy.noBook : undefined}
              selectedTitle={editing?.bookTitle ?? undefined}
              selectFirst={!isEditing}
              value={bookId}
              onChange={setBookId}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <Field
            error={textError ?? undefined}
            id={TEXT_FIELD_ID}
            label={copy.fields.text}
            required
          >
            <Textarea value={text} onChange={(event) => setText(event.target.value)} />
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={pageError ?? undefined} label={copy.fields.page}>
            <Input
              inputMode="numeric"
              value={page}
              onChange={(event) => setPage(event.target.value)}
            />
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
          <SaveIcon isBusy={isSubmitting} />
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
