'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { EmptyState } from '@/shared/ui/empty-state';

import { getTopBooks, type TopBook } from '../api/dashboard-api';
import { useCard } from '../hooks/use-card';
import type { DashboardRange } from '../lib/range';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;

function TopBooksTable({ books }: { books: readonly TopBook[] }) {
  if (books.length === 0) {
    return (
      <EmptyState
        description={copy.topEmptyDescription}
        headingLevel={3}
        icon="book"
        title={copy.topEmptyTitle}
      />
    );
  }

  return (
    <div className={styles.tableScroll}>
      <table className={styles.table}>
        <caption className={styles.srOnly}>{copy.topTitle}</caption>
        <thead>
          <tr>
            <th scope="col">{copy.columns.book}</th>
            <th scope="col">{copy.columns.quantity}</th>
            <th scope="col">{copy.columns.revenue}</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.bookId}>
              <th className={styles.rowHead} scope="row">
                {book.title}
              </th>
              <td data-label={copy.columns.quantity}>{formatNumber(book.quantity)}</td>
              <td data-label={copy.columns.revenue}>{formatMoney(book.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type TopBooksProps = { range: DashboardRange; refreshKey: number };

export function TopBooks({ range, refreshKey }: TopBooksProps) {
  const card = useCard(() => getTopBooks(range), `${range}:${refreshKey}`);

  return (
    <section aria-label={copy.topTitle} className={styles.pan}>
      <h2 className={styles.panTitle}>{copy.topTitle}</h2>
      <p className={styles.sub}>{copy.topSubtitle}</p>
      <CardState
        error={card.error}
        hasData={card.data !== null}
        isLoading={card.isLoading}
        onRetry={card.retry}
      >
        {card.data ? <TopBooksTable books={card.data} /> : null}
      </CardState>
    </section>
  );
}
