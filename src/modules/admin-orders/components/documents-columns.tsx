'use client';

import messages from '@/i18n/messages/ar.json';
import { StatusPill } from '@/shared/ui/admin/status-pill';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminOrderListItem } from '../api/admin-orders-api';
import listStyles from './admin-orders.module.css';
import printStyles from './admin-prints.module.css';
import { listDate } from './orders-columns';

const copy = messages.admin.prints;
const ordersCopy = messages.admin.orders;

export type DocumentRowHandlers = {
  busyId: string | null;
  onOpen: (order: AdminOrderListItem) => void;
  onPrint: (order: AdminOrderListItem) => void;
};

// What was ordered, short: the first book's title and «+ N» for the rest (the list sends the books, so nothing is made up).
function summaryOf(order: AdminOrderListItem) {
  const [first] = order.books ?? [];
  const rest = Math.max(order.itemsCount - 1, 0);

  return (
    <span className={printStyles.summary}>
      <span>{first?.title ?? copy.noValue}</span>
      {rest > 0 ? (
        <span className={printStyles.summaryMore}>
          {copy.summaryMore.replace('{count}', String(rest))}
        </span>
      ) : null}
    </span>
  );
}

// The table that replaces the one-order printed-reports page (Ziad, 2026-12-18): every order, what it holds, an eye that
// opens its documents and a print button for all of them.
export function buildDocumentColumns(
  handlers: DocumentRowHandlers,
): DataTableColumn<AdminOrderListItem>[] {
  return [
    {
      cell: (order) => (
        <span className={listStyles.number} dir="ltr">
          #{order.orderNumber}
        </span>
      ),
      header: ordersCopy.columns.order,
      id: 'order',
      isPrimary: true,
    },
    {
      cell: (order) => <bdi>{order.recipientName}</bdi>,
      header: ordersCopy.columns.customer,
      id: 'customer',
    },
    { cell: summaryOf, header: copy.columns.summary, id: 'summary' },
    {
      cell: (order) => <StatusPill status={order.status} type="order" />,
      header: ordersCopy.columns.status,
      id: 'status',
    },
    {
      cell: (order) => <span className={listStyles.nowrap}>{listDate(order.createdAt)}</span>,
      header: ordersCopy.columns.date,
      id: 'date',
    },
    {
      cell: (order) => (
        <>
          <button
            aria-label={`${copy.viewDocuments}: #${order.orderNumber}`}
            className={listStyles.iconButton}
            onClick={() => handlers.onOpen(order)}
            type="button"
          >
            <Icon name="eye" size="sm" />
          </button>
          <button
            aria-label={`${copy.printOrder}: #${order.orderNumber}`}
            className={listStyles.iconButton}
            disabled={handlers.busyId !== null}
            onClick={() => handlers.onPrint(order)}
            type="button"
          >
            <Icon name="list" size="sm" />
          </button>
        </>
      ),
      header: ordersCopy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
