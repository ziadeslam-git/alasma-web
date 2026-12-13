'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { bookRoute } from '@/shared/config/routes';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { BOOK_COVER_SIZES_THUMB, BookCover } from '@/shared/ui/book-cover';

import { findOrderBook, type OrderBook } from '../api/order-book-api';
import type { Order } from '../api/orders-api';
import styles from './order-details.module.css';

type Item = Order['items'][number];

// The book behind a line, for its cover and its page. Without it the line stays as it was: a drawn cover, no link.
function useOrderBook({ bookId, title }: Item): OrderBook | null {
  const [book, setBook] = useState<OrderBook | null>(null);

  useEffect(() => {
    if (bookId === null) return;

    let isActive = true;

    findOrderBook(bookId, title)
      .then((found) => isActive && setBook(found))
      .catch(() => {});

    return () => {
      isActive = false;
    };
  }, [bookId, title]);

  return book;
}

export function OrderItem({ item }: { item: Item }) {
  const text = messages.orders;
  const book = useOrderBook(item);
  const cover = (
    <BookCover
      as="div"
      imageUrl={book?.coverImageUrl}
      sizes={BOOK_COVER_SIZES_THUMB}
      title={item.title}
      variantKey={`${item.bookId ?? item.bundleId ?? 'item'}-${item.title}`}
    />
  );

  return (
    <li className={styles.item}>
      {book ? (
        // The title beside it is the same link: the cover is a bigger target for a pointer only.
        <Link aria-hidden="true" className={styles.thumb} href={bookRoute(book.slug)} tabIndex={-1}>
          {cover}
        </Link>
      ) : (
        <div className={styles.thumb}>{cover}</div>
      )}
      <div className={styles.itemBody}>
        <b>
          {book ? (
            <Link className={styles.bookLink} href={bookRoute(book.slug)}>
              {item.title}
            </Link>
          ) : (
            item.title
          )}
        </b>
        <small>{text.quantityLabel.replace('{count}', formatNumber(item.quantity))}</small>
        {item.components.length ? (
          <ul className={styles.components}>
            {item.components.map((part) => (
              <li key={part.bookId}>
                {part.title} · {formatNumber(part.quantity)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <span className={styles.linePrice}>{formatMoney(item.lineTotal)}</span>
    </li>
  );
}
