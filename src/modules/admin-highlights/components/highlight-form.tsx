'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker } from '@/modules/admin-books';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Textarea } from '@/shared/ui/input';

import {
  removeHighlight,
  saveHighlight,
  type Highlight,
  type HighlightSlot,
} from '../api/highlights-api';
import styles from './admin-highlights.module.css';

const copy = messages.admin.highlights;

export type HighlightFormProps = {
  slot: HighlightSlot;
  saved: Highlight | null;
  bookTitle?: string;
};

// One of the two picks of the home page: the book, a title and a short text. Empty title or text: the home page shows
// the book's own title and no extra text.
export function HighlightForm({ slot, saved, bookTitle }: HighlightFormProps) {
  const [bookId, setBookId] = useState(saved ? String(saved.bookId) : '');
  const [title, setTitle] = useState(saved?.title ?? '');
  const [text, setText] = useState(saved?.text ?? '');
  const [isStored, setStored] = useState(saved !== null);
  const [message, setMessage] = useState<{ isError: boolean; text: string } | null>(null);
  const [isBusy, setBusy] = useState(false);

  async function run(action: () => Promise<void>, done: string) {
    setBusy(true);
    setMessage(null);

    try {
      await action();
      setMessage({ isError: false, text: done });
    } catch (cause) {
      setMessage({ isError: true, text: getAdminErrorMessage(mapApiError(cause).messageKey) });
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();

    if (!bookId) return setMessage({ isError: true, text: copy.chooseBook });

    void run(async () => {
      await saveHighlight(slot, { bookId: Number(bookId), text, title });
      setStored(true);
    }, copy.saved);
  }

  const remove = () =>
    run(async () => {
      await removeHighlight(slot);
      setStored(false);
      setBookId('');
      setTitle('');
      setText('');
    }, copy.removed);

  return (
    <form aria-label={copy.slots[slot]} className={styles.panel} noValidate onSubmit={submit}>
      <h2>{copy.slots[slot]}</h2>
      <Field label={copy.book}>
        <BookOptionPicker
          emptyLabel={copy.noBook}
          selectedTitle={bookTitle}
          value={bookId}
          onChange={setBookId}
        />
      </Field>
      <Field label={copy.titleField}>
        <Input value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field label={copy.textField}>
        <Textarea value={text} onChange={(event) => setText(event.target.value)} />
      </Field>
      {message ? (
        <p
          className={message.isError ? styles.error : styles.done}
          role={message.isError ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button disabled={isBusy} type="submit">
          {copy.save}
        </Button>
        {isStored ? (
          <Button disabled={isBusy} onClick={() => void remove()} variant="outline">
            {copy.remove}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
