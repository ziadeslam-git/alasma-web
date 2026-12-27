'use client';

import { useEffect, useId, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Input, Select } from '@/shared/ui/input';

import { listBookOptions, type BookOption } from '../api/book-options-api';
import styles from './book-option-picker.module.css';
import { SEARCH_DEBOUNCE_MS } from '@/shared/config/timing';

const copy = messages.admin.bookPicker;

export type BookOptionPickerProps = {
  value: string;
  // The second argument is the title of the chosen book (empty for the empty choice).
  onChange: (bookId: string, title: string) => void;
  // Text of the empty choice; leave it out when the first book should be chosen at once.
  emptyLabel?: string;
  // A book the form already holds (editing) that may not be in the current results.
  selectedTitle?: string;
  // The first result is chosen when nothing is: a new quote starts on a book.
  selectFirst?: boolean;
};

// The book picker of the admin forms: a search box (debounced, GET /admin/books/options?q=) over a select of the
// matches. The select takes the id of the surrounding Field; the chosen book stays in the list while the search changes.
export function BookOptionPicker({
  value,
  onChange,
  emptyLabel,
  selectedTitle,
  selectFirst = false,
}: BookOptionPickerProps) {
  const searchId = useId();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState<readonly BookOption[]>([]);
  const [hasFailed, setFailed] = useState(false);
  const [known, setKnown] = useState<ReadonlyMap<number, string>>(new Map());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    let isActive = true;

    listBookOptions({ q: query })
      .then((items) => {
        if (!isActive) return;
        setKnown((current) => {
          const next = new Map(current);

          for (const book of items) next.set(book.id, book.title);

          return next;
        });
        setBooks(items);
        setFailed(false);
        if (selectFirst && !value && !emptyLabel && items[0])
          onChange(String(items[0].id), items[0].title);
      })
      .catch(() => isActive && setFailed(true));

    return () => {
      isActive = false;
    };
    // `onChange` and `value` only matter for the first choice, made once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  function onSearch(text: string) {
    setSearch(text);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(() => setQuery(text.trim()), SEARCH_DEBOUNCE_MS);
  }

  const chosenId = Number(value);
  const isListed = books.some((book) => book.id === chosenId);
  const chosenTitle = known.get(chosenId) ?? selectedTitle;

  return (
    <div className={styles.picker}>
      <Input
        aria-label={copy.search}
        id={searchId}
        placeholder={copy.search}
        type="search"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <Select
        value={value}
        onChange={(event) =>
          onChange(event.target.value, known.get(Number(event.target.value)) ?? '')
        }
      >
        {emptyLabel ? <option value="">{emptyLabel}</option> : null}
        {value && !isListed && chosenTitle ? <option value={value}>{chosenTitle}</option> : null}
        {books.map((book) => (
          <option key={book.id} value={book.id}>
            {book.title}
          </option>
        ))}
      </Select>
      {hasFailed ? (
        <p className={styles.note} role="alert">
          {copy.failed}
        </p>
      ) : books.length === 0 && query ? (
        <p className={styles.note}>{copy.empty}</p>
      ) : null}
    </div>
  );
}
