'use client';

import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { BOOK_COVER_SIZES_THUMB, BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';

import type { StockBook } from '../api/admin-stock-books-api';
import { SoonCheckbox } from '@/shared/ui/soon';
import styles from './admin-stock.module.css';

const copy = messages.admin.stock;

type Tone = 'low' | 'ok' | 'out';

// The chip of design/AdmStock.dc.html .sb2: green, amber at or under the book's own alert threshold, red at zero.
function toneOf(book: Pick<StockBook, 'lowStockThreshold' | 'stockQuantity'>): Tone {
  if (book.stockQuantity <= 0) return 'out';

  return book.stockQuantity <= book.lowStockThreshold ? 'low' : 'ok';
}

const toneClass: Record<Tone, string> = {
  low: styles.chipLow ?? '',
  ok: styles.chipOk ?? '',
  out: styles.chipOut ?? '',
};

export type StockColumnHandlers = {
  onAdjust: (book: StockBook) => void;
  onHistory: (book: StockBook) => void;
  selectedId: number | null;
};

// The columns of design/AdmStock.dc.html. Not drawn because the contract has no data for it: the level bar. The line under the title is the internal code (no author field).
export function buildStockColumns(handlers: StockColumnHandlers): DataTableColumn<StockBook>[] {
  return [
    {
      cell: () => <SoonCheckbox ariaLabel={copy.selectRow} className={styles.checkbox} />,
      header: copy.columns.select,
      headerContent: <SoonCheckbox ariaLabel={copy.selectAll} className={styles.checkbox} />,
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
          </div>
        </div>
      ),
      header: copy.columns.book,
      id: 'book',
      isPrimary: true,
    },
    {
      cell: (book) => formatNumber(book.stockQuantity),
      header: copy.columns.quantity,
      id: 'quantity',
    },
    {
      cell: (book) => (
        <span className={`${styles.chip} ${toneClass[toneOf(book)]}`} data-tone={toneOf(book)}>
          {copy.status[toneOf(book)]}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      // The customers waiting for the book (openStockAlertsCount); none keeps the neutral dash.
      cell: (book) =>
        book.openStockAlertsCount > 0 ? (
          <span className={`${styles.chip} ${styles.chipIn}`}>
            {copy.waiting.replace('{count}', formatNumber(book.openStockAlertsCount))}
          </span>
        ) : (
          <span className={`${styles.chip} ${styles.chipGray}`}>—</span>
        ),
      header: copy.columns.notify,
      id: 'notify',
      priority: 'low',
    },
    {
      cell: (book) => (
        <>
          <button
            aria-label={`${copy.adjust}: ${book.title}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onAdjust(book)}
          >
            <Icon name="plus" size="sm" />
          </button>
          <button
            aria-label={`${copy.history}: ${book.title}`}
            aria-pressed={handlers.selectedId === book.id}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onHistory(book)}
          >
            <Icon name="list" size="sm" />
          </button>
        </>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
