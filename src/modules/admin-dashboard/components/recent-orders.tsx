'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { hasPermission } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatDateTime, formatMoney, formatNumber } from '@/shared/lib/format';
import { STATUS_TONES } from '@/shared/ui/admin/status-pill';
import { Icon } from '@/shared/ui/icon';

import {
  getRecentOrders,
  type OrderStatusValue,
  type RecentOrder,
  type RecentOrdersQuery,
} from '../api/dashboard-api';
import { useCard } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;
const statusLabels: Record<string, string> = messages.admin.status.order;
const STATUS_KEYS = Object.keys(statusLabels) as OrderStatusValue[];
const toneClass: Record<string, string> = {
  danger: styles.toneDanger ?? '',
  info: styles.toneInfo ?? '',
  neutral: styles.toneNeutral ?? '',
  success: styles.toneSuccess ?? '',
  warning: styles.toneWarning ?? '',
};

function OrderRow({ order }: { order: RecentOrder }) {
  const tone = STATUS_TONES.order[order.status] ?? 'neutral';
  const columns = copy.recent.columns;

  return (
    <tr>
      <td data-label={columns.number}>
        <Link className={styles.orderLink} href={`${routes.admin}/orders/${order.orderId}`}>
          {order.orderNumber}
        </Link>
      </td>
      <td data-label={columns.customer}>
        <span className={styles.what}>
          <span className={styles.ico}>
            <Icon name={order.itemsCount > 1 ? 'package' : 'book'} size="sm" />
          </span>
          <span>
            {order.recipientName}
            <small className={styles.itemsNote}>
              {copy.recent.itemsCount.replace('{count}', formatNumber(order.itemsCount))}
            </small>
          </span>
        </span>
      </td>
      <td data-label={columns.total}>{formatMoney(order.total)}</td>
      <td data-label={columns.status}>
        <span className={`${styles.stt} ${toneClass[tone] ?? ''}`}>
          {statusLabels[order.status] ?? order.status}
        </span>
      </td>
      <td data-label={columns.date}>{formatDateTime(order.createdAt)}</td>
    </tr>
  );
}

function OrdersTable({ orders }: { orders: readonly RecentOrder[] }) {
  const columns = copy.recent.columns;

  if (orders.length === 0) return <p className={styles.muted}>{copy.recent.empty}</p>;

  return (
    <div className={styles.tableScroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{columns.number}</th>
            <th scope="col">{columns.customer}</th>
            <th scope="col">{columns.total}</th>
            <th scope="col">{columns.status}</th>
            <th scope="col">{columns.date}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderRow key={order.orderId} order={order} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// "أحدث الطلبات" of the frame: the first page of the real orders list (5 rows) with its own search and status filter,
// both answered by the API. The frame's row checkboxes and "more" buttons have no bulk or row action behind them, so
// they are not drawn.
export function RecentOrders({ refreshKey }: { refreshKey: number }) {
  const { user } = useAuth();
  const canSee = hasPermission(user?.permissions ?? [], ADMIN_PERMISSIONS.ordersView);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<RecentOrdersQuery>({ q: '', status: '' });
  const card = useCard(
    () => (canSee ? getRecentOrders(filter) : Promise.resolve([])),
    `${filter.q}|${filter.status}|${refreshKey}`,
  );

  if (!canSee) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFilter((current) => ({ ...current, q: draft.trim() }));
  };

  return (
    <section aria-label={copy.recent.title} className={`${styles.pan} ${styles.recent}`}>
      <div className={styles.panHead}>
        <h2 className={styles.panH2}>{copy.recent.title}</h2>
        <form className={styles.tools} onSubmit={submit} role="search">
          <label className={styles.search}>
            <Icon name="search" size="sm" />
            <input
              aria-label={copy.recent.searchLabel}
              className={styles.field}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={copy.recent.searchPlaceholder}
              type="search"
              value={draft}
            />
          </label>
          <select
            aria-label={copy.recent.filterLabel}
            className={styles.select}
            onChange={(event) =>
              setFilter((current) => ({
                ...current,
                status: event.target.value as OrderStatusValue | '',
              }))
            }
            value={filter.status}
          >
            <option value="">{copy.recent.allStatuses}</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {statusLabels[key]}
              </option>
            ))}
          </select>
        </form>
      </div>
      <CardState
        error={card.error}
        hasData={card.data !== null}
        isLoading={card.isLoading}
        onRetry={card.retry}
      >
        {card.data ? <OrdersTable orders={card.data} /> : null}
      </CardState>
    </section>
  );
}
