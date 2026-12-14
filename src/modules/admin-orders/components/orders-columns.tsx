import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { StatusPill } from '@/shared/ui/admin/status-pill';

import type { AdminOrderListItem } from '../api/admin-orders-api';
import { SoonCheckbox } from '@/shared/ui/soon';
import styles from './admin-orders.module.css';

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

// The columns of design/AdmOrders.dc.html. Money comes from the API as sent. What the list endpoint has no data for
// is drawn but inert: the selection boxes (no bulk action) and the edit and delete buttons (no screen yet). An order with
// no payment status gets the frame's dash. Nothing is invented.
export const ORDER_COLUMNS: readonly DataTableColumn<AdminOrderListItem>[] = [
  {
    cell: () => <SoonCheckbox ariaLabel={copy.selectRow} className={styles.checkbox} />,
    header: copy.columns.select,
    headerContent: <SoonCheckbox ariaLabel={copy.selectAll} className={styles.checkbox} />,
    id: 'select',
    isSelection: true,
  },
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
  { cell: (order) => order.recipientName, header: copy.columns.customer, id: 'customer' },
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
        <Link aria-label={copy.viewOrder} className={styles.iconButton} href={orderHref(order)}>
          <Icon name="eye" size="sm" />
        </Link>
        <button
          aria-label={copy.editOrder}
          className={styles.iconButton}
          disabled
          title={copy.soon}
          type="button"
        >
          <Icon name="settings" size="sm" />
        </button>
        <button
          aria-label={copy.deleteOrder}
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
