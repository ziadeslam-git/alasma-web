'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Input } from '@/shared/ui/input';

import { searchAdminBooks, type AdminBookListItem } from '../api/bundles-api';
import type { BundleItemValue } from '../lib/bundle-form';
import styles from './bundles.module.css';

const copy = messages.admin.bundles.picker;
const SEARCH_DELAY_MS = 300;
const RESULTS_PAGE_SIZE = 8;

type Settled = { books: AdminBookListItem[]; error: boolean; q: string };

export type BookPickerProps = {
  error?: string;
  items: BundleItemValue[];
  onChange: (items: BundleItemValue[]) => void;
};

// Search a book by title, add it with a quantity, remove it. The list of the bundle is the form's own value: the
// picker never keeps a second copy.
export function BookPicker({ error, items, onChange }: BookPickerProps) {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), SEARCH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    if (query === '') return undefined;

    let isActive = true;

    searchAdminBooks(query, RESULTS_PAGE_SIZE)
      .then((list) => {
        if (isActive) setSettled({ books: list.items, error: false, q: query });
      })
      .catch(() => {
        if (isActive) setSettled({ books: [], error: true, q: query });
      });

    return () => {
      isActive = false;
    };
  }, [query]);

  const current = settled !== null && settled.q === query && query !== '' ? settled : null;
  const isAdded = (id: number) => items.some((item) => item.bookId === id);

  return (
    <fieldset className={styles.fieldset}>
      <legend>{copy.label}</legend>
      <div className={styles.picker}>
        <Input
          aria-label={copy.search}
          placeholder={copy.search}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        {current?.error ? <p role="alert">{copy.searchFailed}</p> : null}
        {current && !current.error && current.books.length === 0 ? (
          <p className={styles.hint}>{copy.noResults}</p>
        ) : null}
        {current && current.books.length > 0 ? (
          <ul className={styles.pickList}>
            {current.books.map((book) => (
              <li key={book.id}>
                <span>{book.title}</span>
                <button
                  className={styles.softButton}
                  disabled={isAdded(book.id)}
                  type="button"
                  onClick={() =>
                    onChange([...items, { bookId: book.id, quantity: '1', title: book.title }])
                  }
                >
                  {isAdded(book.id) ? copy.alreadyAdded : copy.add}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {items.length === 0 ? (
          <p className={styles.hint}>{copy.none}</p>
        ) : (
          <ul className={styles.pickList} aria-label={copy.label}>
            {items.map((item) => (
              <li key={item.bookId}>
                <span>{item.title}</span>
                <span className={styles.qty}>
                  <Input
                    aria-label={`${copy.quantity} ${item.title}`}
                    inputMode="numeric"
                    value={item.quantity}
                    onChange={(event) =>
                      onChange(
                        items.map((row) =>
                          row.bookId === item.bookId
                            ? { ...row, quantity: event.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                  <button
                    aria-label={`${copy.remove} ${item.title}`}
                    className={styles.iconButton}
                    type="button"
                    onClick={() => onChange(items.filter((row) => row.bookId !== item.bookId))}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
