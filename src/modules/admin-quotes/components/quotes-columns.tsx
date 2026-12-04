'use client';

import messages from '@/i18n/messages/ar.json';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminQuote } from '../api/quotes-api';
import styles from './quotes.module.css';

const copy = messages.admin.quotesPage;

export type QuoteHandlers = {
  onDelete: (quote: AdminQuote) => void;
  onEdit: (quote: AdminQuote) => void;
};

// The columns of design/AdmQuotes.dc.html. The select boxes are drawn inert (no bulk endpoint). A quote that has no
// book (the API allows an author-only quote) shows its author, and a quote with neither shows a dash. Delete and the
// hidden chip are the API's: the frame draws both buttons, and every quote there is visible.
export function buildQuoteColumns(handlers: QuoteHandlers): DataTableColumn<AdminQuote>[] {
  return [
    {
      cell: () => (
        <input aria-label={copy.selectRow} className={styles.checkbox} disabled type="checkbox" />
      ),
      header: copy.selectRow,
      headerContent: (
        <input aria-label={copy.selectAll} className={styles.checkbox} disabled type="checkbox" />
      ),
      id: 'select',
      isSelection: true,
    },
    {
      cell: (quote) => <span className={styles.quoteText}>«{quote.text}»</span>,
      header: copy.columns.quote,
      id: 'quote',
    },
    {
      cell: (quote) => quote.bookTitle ?? copy.noBookCell,
      header: copy.columns.book,
      id: 'book',
    },
    {
      cell: (quote) => (
        <span className={`${styles.chip} ${quote.isActive ? styles.chipOk : styles.chipGray}`}>
          {quote.isActive ? copy.status.visible : copy.status.hidden}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (quote) => (
        <>
          <button
            aria-label={`${copy.edit}: ${quote.text}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onEdit(quote)}
          >
            <Icon name="settings" size="sm" />
          </button>
          <button
            aria-label={`${copy.delete}: ${quote.text}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onDelete(quote)}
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
}
