import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { bookRoute } from '@/shared/config/routes';
import { formatDate, formatNumber } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';

import type { MyBook } from '../api/my-books-api';
import styles from './my-books.module.css';

// A purchased book: the cover filling the card (owner decision), then title, authors, the last purchase and how many
// copies. It links to the book page. There is no price: the list says what was bought, not what it costs.
export function MyBookCard({ book, priority = false }: { book: MyBook; priority?: boolean }) {
  const text = messages.myBooks;

  return (
    <Link className={styles.card} href={bookRoute(book.slug)}>
      <div className={styles.box}>
        <BookCover
          as="div"
          className={styles.cover}
          imageUrl={book.coverImageUrl}
          priority={priority}
          title={book.title}
          variantKey={book.slug}
        />
      </div>
      <div className={styles.meta}>
        <h3 className={styles.bookTitle}>{book.title}</h3>
        {book.authors.length > 0 ? (
          <small className={styles.author}>
            {book.authors.join(messages.catalog.authorSeparator)}
          </small>
        ) : null}
        <small className={styles.detail}>
          {text.purchasedAt.replace('{date}', formatDate(book.lastPurchasedAt))}
        </small>
        {book.totalQuantity > 1 ? (
          <small className={styles.detail}>
            {text.quantity.replace('{count}', formatNumber(book.totalQuantity))}
          </small>
        ) : null}
      </div>
    </Link>
  );
}
