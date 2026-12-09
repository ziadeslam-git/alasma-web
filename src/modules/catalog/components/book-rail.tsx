'use client';

import { useRef } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';

import type { BookCardItem } from '../types';
import { BookCard } from './book-card';
import styles from './book-rail.module.css';

type BookRailProps = { books: readonly BookCardItem[]; heading: string; id: string };

// One scrolling row with the frame's two arrow buttons (the "also liked" block of design/Product.dc.html).
export function BookRail({ books, heading, id }: BookRailProps) {
  const text = messages.catalog.detail.related;
  const row = useRef<HTMLUListElement>(null);

  // The page is right to left, so "next" scrolls towards negative offsets.
  function move(direction: 1 | -1) {
    row.current?.scrollBy({ left: -direction * row.current.clientWidth, behavior: 'smooth' });
  }

  return (
    <>
      <div className={styles.header}>
        <h2 id={id}>{heading}</h2>
        <div className={styles.arrows}>
          <button aria-label={text.previous} onClick={() => move(-1)} type="button">
            <Icon name="chev-r" size="sm" />
          </button>
          <button aria-label={text.next} onClick={() => move(1)} type="button">
            <Icon name="chev-l" size="sm" />
          </button>
        </div>
      </div>
      <ul className={styles.row} ref={row}>
        {books.map((book) => (
          <li key={book.slug}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
    </>
  );
}
