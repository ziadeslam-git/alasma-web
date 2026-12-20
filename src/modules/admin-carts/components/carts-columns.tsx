'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';

import type { AbandonedCart } from '../api/carts-api';
import styles from './admin-carts.module.css';

const copy = messages.admin.abandonedCarts;

// The columns of design/AdmCarts.dc.html that the API can fill: customer, books, value, last activity, reminder. The
// «send a reminder» button of the frame has no endpoint, so it is not drawn.
export function buildCartColumns(): DataTableColumn<AbandonedCart>[] {
  return [
    {
      cell: (cart) => (
        <div className={styles.customer}>
          <b>{cart.fullName}</b>
          {cart.email ? (
            <span className={styles.muted} dir="ltr">
              {cart.email}
            </span>
          ) : null}
        </div>
      ),
      header: copy.columns.customer,
      id: 'customer',
      isPrimary: true,
    },
    {
      cell: (cart) => formatNumber(cart.itemsCount),
      header: copy.columns.items,
      id: 'items',
    },
    {
      cell: (cart) => formatMoney(cart.subtotal),
      header: copy.columns.value,
      id: 'value',
    },
    {
      cell: (cart) => formatDate(cart.lastChangedAt),
      header: copy.columns.lastChange,
      id: 'lastChange',
    },
    {
      cell: (cart) =>
        cart.reminderSentAt ? (
          <span className={`${styles.chip} ${styles.chipOk}`}>
            {copy.reminderSent.replace('{date}', formatDate(cart.reminderSentAt))}
          </span>
        ) : (
          <span className={`${styles.chip} ${styles.chipGray}`}>{copy.reminderNone}</span>
        ),
      header: copy.columns.reminder,
      id: 'reminder',
    },
  ];
}
