'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker } from '@/modules/admin-books';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { focusFirstInvalid } from '@/shared/ui/admin/form';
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
const formCopy = messages.admin.form;
// The limits of the API (HighlightRequestValidator): both texts are required.
const TITLE_MAX = 150;
const TEXT_MAX = 500;

function textIssue(value: string, max: number): string | undefined {
  const length = value.trim().length;

  if (length === 0) return formCopy.required;

  return length > max ? formCopy.maxLength.replace('{max}', String(max)) : undefined;
}

export type HighlightFormProps = {
  slot: HighlightSlot;
  saved: Highlight | null;
  bookTitle?: string;
};

// One of the two picks of the home page: the book, a title and a short text. The API requires all three.
export function HighlightForm({ slot, saved, bookTitle }: HighlightFormProps) {
  const [bookId, setBookId] = useState(saved ? String(saved.bookId) : '');
  const [title, setTitle] = useState(saved?.title ?? '');
  const [text, setText] = useState(saved?.text ?? '');
  const [isStored, setStored] = useState(saved !== null);
  const [message, setMessage] = useState<{ isError: boolean; text: string } | null>(null);
  const [errors, setErrors] = useState<{ text?: string; title?: string }>({});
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!bookId) return setMessage({ isError: true, text: copy.chooseBook });

    const next = { text: textIssue(text, TEXT_MAX), title: textIssue(title, TITLE_MAX) };

    setErrors(next);

    if (next.text !== undefined || next.title !== undefined) {
      setMessage(null);
      focusFirstInvalid(event.currentTarget);

      return;
    }

    void run(async () => {
      await saveHighlight(slot, { bookId: Number(bookId), text: text.trim(), title: title.trim() });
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
      setErrors({});
    }, copy.removed);

  return (
    <form aria-label={copy.slots[slot]} className={styles.panel} noValidate onSubmit={submit}>
      <h2>{copy.slots[slot]}</h2>
      <Field label={copy.book} required>
        <BookOptionPicker
          emptyLabel={copy.noBook}
          selectedTitle={bookTitle}
          value={bookId}
          onChange={setBookId}
        />
      </Field>
      <Field error={errors.title} label={copy.titleField} required>
        <Input value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field error={errors.text} label={copy.textField} required>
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
        <Button loading={isBusy} type="submit">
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
