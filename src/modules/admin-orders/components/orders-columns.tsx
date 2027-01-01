import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { StatusPill } from '@/shared/ui/admin/status-pill';

import type { AdminOrderListItem } from '../api/admin-orders-api';
import styles from './admin-orders.module.css';
import { OrderCancelLink, OrderStatusLink, OrderViewLink } from './order-view-link';

const copy = messages.admin.orders;

// The frame shows "12 أكتوبر": the year is left out for this year's orders and kept for older ones, so a list that
// reaches back past January stays unambiguous.
export function listDate(value: string, now: Date = new Date()): string {
  const full = formatDate(value);
  const suffix = ` ${now.getFullYear()}`;

  return full.endsWith(suffix) ? full.slice(0, -suffix.length) : full;
}

export function orderHref(order: Pick<AdminOrderListItem, 'orderId'>): string {
  return `/admin/orders/${order.orderId}`;
}

// The columns of design/AdmOrders.dc.html without its selection column (there is no bulk action; Ziad, 2027-01-01).
// Money comes from the API as sent. An order with no payment status gets the frame's dash. Nothing is invented.
export const ORDER_COLUMNS: readonly DataTableColumn<AdminOrderListItem>[] = [
  {
    cell: (order) => (
      <span className={styles.number} dir="ltr">
        #{order.orderNumber}
      </span>
    ),
    header: copy.columns.order,
    id: 'order',
    isPrimary: true,
  },
  {
    // <bdi>: a name typed in Latin letters or with punctuation keeps its own direction inside the Arabic table.
    cell: (order) => <bdi>{order.recipientName}</bdi>,
    header: copy.columns.customer,
    id: 'customer',
  },
  {
    cell: (order) => formatNumber(order.itemsCount),
    header: copy.columns.books,
    id: 'books',
  },
  {
    cell: (order) => <b className={styles.nowrap}>{formatMoney(order.total)}</b>,
    header: copy.columns.total,
    id: 'total',
  },
  {
    cell: (order) => (
      <span className={styles.nowrap}>{copy.paymentMethods[order.paymentMethod]}</span>
    ),
    header: copy.columns.payment,
    id: 'payment',
  },
  {
    cell: (order) =>
      order.paymentStatus ? (
        <StatusPill status={order.paymentStatus} type="payment" />
      ) : (
        <span className={styles.dashPill}>—</span>
      ),
    header: copy.columns.paymentStatus,
    id: 'paymentStatus',
  },
  {
    cell: (order) => <StatusPill status={order.status} type="order" />,
    header: copy.columns.status,
    id: 'status',
  },
  {
    cell: (order) => <span className={styles.nowrap}>{listDate(order.createdAt)}</span>,
    header: copy.columns.date,
    id: 'date',
  },
  {
    cell: (order) => (
      <>
        <OrderViewLink orderId={order.orderId} />
        <OrderStatusLink orderId={order.orderId} status={order.status} />
        <OrderCancelLink orderId={order.orderId} status={order.status} />
      </>
    ),
    header: copy.columns.actions,
    id: 'actions',
    isActions: true,
  },
];
