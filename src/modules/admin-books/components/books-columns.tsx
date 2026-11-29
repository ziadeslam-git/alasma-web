import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { StatusPill } from '@/shared/ui/admin/status-pill';
import { BOOK_COVER_SIZES_THUMB, BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';

import type { AdminBookListItem } from '../api/admin-books-api';
import styles from './admin-books.module.css';

const copy = messages.admin.books;

export type StockTone = 'low' | 'ok' | 'out';

// The stock chip of design/AdmBooks.dc.html .sb2: green, amber under the book's own alert threshold, red at zero.
export function stockTone(
  book: Pick<AdminBookListItem, 'lowStockThreshold' | 'stockQuantity'>,
): StockTone {
  if (book.stockQuantity <= 0) return 'out';

  return book.stockQuantity <= book.lowStockThreshold ? 'low' : 'ok';
}

const toneClass: Record<StockTone, string> = {
  low: styles.stockLow ?? '',
  ok: styles.stockOk ?? '',
  out: styles.stockOut ?? '',
};

// The public page of the book (the admin edit screen is task 14, so edit and delete stay drawn and inert).
export function bookHref(book: Pick<AdminBookListItem, 'slug'>): string {
  return `/books/${book.slug}`;
}

// The columns of design/AdmBooks.dc.html. The list endpoint has no author, category or publisher, so the line under
// the title is the internal code. Selection, edit and delete have no action yet: drawn, disabled, not-allowed cursor.
export const BOOK_COLUMNS: readonly DataTableColumn<AdminBookListItem>[] = [
  {
    cell: () => (
      <input aria-label={copy.selectRow} className={styles.checkbox} disabled type="checkbox" />
    ),
    header: copy.columns.select,
    headerContent: (
      <input aria-label={copy.selectAll} className={styles.checkbox} disabled type="checkbox" />
    ),
    id: 'select',
    isSelection: true,
  },
  {
    cell: (book) => (
      <div className={styles.cellBook}>
        <span className={styles.thumb}>
          <BookCover
            as="div"
            imageUrl={book.coverImageUrl}
            sizes={BOOK_COVER_SIZES_THUMB}
            title={book.title}
            variantKey={book.slug}
          />
        </span>
        <div>
          <b>{book.title}</b>
          <small dir="ltr">{book.internalCode}</small>
          {book.isDeleted ? <span className={styles.deletedBadge}>{copy.deleted}</span> : null}
        </div>
      </div>
    ),
    header: copy.columns.book,
    id: 'book',
    isPrimary: true,
  },
  {
    cell: (book) => <span dir="ltr">{book.isbn ?? '—'}</span>,
    header: copy.columns.isbn,
    id: 'isbn',
  },
  {
    cell: (book) => <b className={styles.nowrap}>{formatMoney(book.price)}</b>,
    header: copy.columns.price,
    id: 'price',
  },
  {
    cell: (book) =>
      book.discountPercent > 0 ? (
        <span className={styles.discount}>
          {copy.discount.replace('{n}', formatNumber(book.discountPercent))}
        </span>
      ) : (
        <span className={styles.muted}>—</span>
      ),
    header: copy.columns.discount,
    id: 'discount',
    priority: 'low',
  },
  {
    cell: (book) => (
      <span className={`${styles.stock} ${toneClass[stockTone(book)]}`} data-tone={stockTone(book)}>
        {formatNumber(book.stockQuantity)}
      </span>
    ),
    header: copy.columns.stock,
    id: 'stock',
  },
  {
    cell: (book) => <StatusPill status={book.status} type="book" />,
    header: copy.columns.status,
    id: 'status',
  },
  {
    cell: (book) => (
      <>
        <Link aria-label={copy.viewBook} className={styles.iconButton} href={bookHref(book)}>
          <Icon name="eye" size="sm" />
        </Link>
        <Link
          aria-label={copy.editBook}
          className={styles.iconButton}
          href={`${routes.admin}/books/${book.id}`}
        >
          <Icon name="settings" size="sm" />
        </Link>
        <button
          aria-label={copy.deleteBook}
          className={styles.iconButton}
          disabled
          title={copy.soon}
          type="button"
        >
          <Icon name="trash" size="sm" />
        </button>
      </>
    ),
    header: copy.columns.actions,
    id: 'actions',
    isActions: true,
  },
];
