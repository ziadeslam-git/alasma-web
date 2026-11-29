'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatDateTime, formatNumber } from '@/shared/lib/format';
import { Skeleton } from '@/shared/ui/skeleton';

import type { StockMovement } from '../api/admin-stock-api';
import { useStockMovements } from '../hooks/use-stock-movements';
import styles from './admin-stock.module.css';

const copy = messages.admin.stock.movements;
const typeLabels: Record<string, string> = messages.admin.stock.types;
const MINUS = '−';

function quantityText(quantity: number): string {
  return `${quantity < 0 ? MINUS : '+'}${formatNumber(Math.abs(quantity))}`;
}

function performerText(movement: StockMovement): string {
  if (movement.createdBy === null || movement.createdBy === undefined) return copy.bySystem;

  return copy.byUser.replace('{id}', formatNumber(movement.createdBy));
}

function MovementItem({ movement }: { movement: StockMovement }) {
  const details = [
    formatDateTime(movement.createdAt),
    performerText(movement),
    copy.after.replace('{n}', formatNumber(movement.stockAfter)),
    movement.orderId ? copy.order.replace('{id}', movement.orderId.slice(0, 8)) : null,
  ].filter((part): part is string => part !== null);

  return (
    <li data-movement-type={movement.type}>
      <i aria-hidden="true" />
      <span>
        <b>{`${typeLabels[movement.type] ?? movement.type}: ${quantityText(movement.quantity)}`}</b>
        {movement.reason ? <small>{movement.reason}</small> : null}
        <small>{details.join(' · ')}</small>
      </span>
    </li>
  );
}

// design/AdmStock.dc.html .tl: the movements of one book, newest first, ten to a page. Every number is the
// server's own (the quantity of the movement and the stock after it); the browser adds nothing up.
export function MovementsList({ bookId, refreshKey }: { bookId: number; refreshKey: number }) {
  const [page, setPage] = useState(1);
  const movements = useStockMovements(bookId, page, refreshKey);
  const { data } = movements;

  if (movements.hasFailed) {
    return (
      <div role="alert">
        <p className={styles.error}>{copy.error}</p>
        <button className={styles.pagerButton} onClick={movements.retry} type="button">
          {copy.retry}
        </button>
      </div>
    );
  }

  if (!data) return <Skeleton shape="block" size="lg" />;

  if (data.items.length === 0) return <p className={styles.hint}>{copy.empty}</p>;

  return (
    <div aria-label={copy.label} role="region">
      <ul className={styles.timeline}>
        {data.items.map((movement) => (
          <MovementItem key={movement.id} movement={movement} />
        ))}
      </ul>
      {(data.totalPages ?? 1) > 1 ? (
        <div className={styles.pager}>
          <button
            className={styles.pagerButton}
            disabled={!data.hasPreviousPage}
            onClick={() => setPage(page - 1)}
            type="button"
          >
            {copy.previous}
          </button>
          <span>
            {copy.page
              .replace('{page}', formatNumber(data.page))
              .replace('{total}', formatNumber(data.totalPages ?? 1))}
          </span>
          <button
            className={styles.pagerButton}
            disabled={!data.hasNextPage}
            onClick={() => setPage(page + 1)}
            type="button"
          >
            {copy.next}
          </button>
        </div>
      ) : null}
    </div>
  );
}
