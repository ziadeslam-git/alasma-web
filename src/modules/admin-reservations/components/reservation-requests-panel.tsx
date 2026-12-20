'use client';

import { useEffect, useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';
import { formatDate, formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  cancelAdminReservationRequest,
  listAdminReservationRequests,
  type AdminReservationRequest,
  type ReservationRequestFilter,
} from '../api/reservation-requests-api';
import styles from './reservations.module.css';

const copy = messages.admin.reservationRequests;
const FILTERS: readonly ReservationRequestFilter[] = ['open', 'converted', 'cancelled'];
const NOT_FOUND_STATUS = 404;

type Settled = {
  error: unknown;
  items: AdminReservationRequest[] | null;
  key: string;
};

// The customers' «احجز الآن» requests for out-of-stock books (T066). They are drawn under the reservations list; a
// closed Catalog.BookRequests flag answers 404, and then the whole panel is hidden.
export function ReservationRequestsPanel() {
  const { show } = useToast();
  const [filter, setFilter] = useState<ReservationRequestFilter>('open');
  const [reloadCount, setReloadCount] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [pending, setPending] = useState<AdminReservationRequest | null>(null);
  const key = `${reloadCount}|${filter}`;

  useEffect(() => {
    let isActive = true;

    listAdminReservationRequests(filter)
      .then((items) => {
        if (isActive) setSettled({ error: null, items, key });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ error: cause, items: null, key });
      });

    return () => {
      isActive = false;
    };
  }, [filter, key]);

  const isCurrent = settled?.key === key;
  const items = isCurrent ? (settled?.items ?? null) : null;
  const error = isCurrent ? (settled?.error ?? null) : null;
  const reload = () => setReloadCount((count) => count + 1);

  const columns = useMemo<DataTableColumn<AdminReservationRequest>[]>(
    () => [
      { cell: (row) => <b>{row.bookTitle}</b>, header: copy.columns.book, id: 'book' },
      {
        cell: (row) => (
          <div className={styles.cellCustomer}>
            <b>{row.name}</b>
            <span className={styles.muted} dir="ltr">
              {row.email}
            </span>
            {row.phone ? (
              <span className={styles.muted} dir="ltr">
                {row.phone}
              </span>
            ) : null}
          </div>
        ),
        header: copy.columns.customer,
        id: 'customer',
      },
      { cell: (row) => formatNumber(row.quantity), header: copy.columns.quantity, id: 'quantity' },
      {
        cell: (row) => (row.isRegistered ? copy.registered : copy.guest),
        header: copy.columns.account,
        id: 'account',
      },
      {
        cell: (row) => <span className={styles.nowrap}>{formatDate(row.createdAt)}</span>,
        header: copy.columns.date,
        id: 'date',
      },
      {
        cell: (row) => (
          <span className={`${styles.chip} ${styles.chipGray}`}>{copy.status[row.status]}</span>
        ),
        header: copy.columns.status,
        id: 'status',
      },
      {
        cell: (row) =>
          row.status === 'Open' ? (
            <button
              aria-label={`${copy.cancel}: ${row.bookTitle}`}
              className={styles.iconButton}
              onClick={() => setPending(row)}
              type="button"
            >
              <Icon name="x" size="sm" />
            </button>
          ) : null,
        header: copy.columns.actions,
        id: 'actions',
        isActions: true,
      },
    ],
    [],
  );

  async function confirm() {
    if (!pending) return;
    try {
      await cancelAdminReservationRequest(pending.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }
    show(copy.cancelled, { closeLabel: messages.admin.toastClose, kind: 'success' });
    reload();
  }

  if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) return null;

  return (
    <div className={styles.panel}>
      <h2>{copy.title}</h2>
      <p className={styles.subtitle}>{copy.subtitle}</p>
      <div className={styles.toolbar}>
        <Select
          aria-label={copy.filterLabel}
          onChange={(event) => setFilter(event.target.value as ReservationRequestFilter)}
          value={filter}
        >
          {FILTERS.map((value) => (
            <option key={value} value={value}>
              {copy.filters[value]}
            </option>
          ))}
        </Select>
      </div>
      <DataTable
        columns={columns}
        getRowKey={(row) => String(row.id)}
        isError={error !== null}
        isFiltered={filter !== 'open'}
        isLoading={!isCurrent}
        onRetry={reload}
        rows={items ?? []}
        skeletonRows={3}
      />
      <ConfirmDialog
        confirmLabel={copy.cancelConfirm}
        description={copy.cancelBody}
        open={pending !== null}
        title={copy.cancelTitle.replace('{book}', pending?.bookTitle ?? '')}
        tone="danger"
        onConfirm={confirm}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPending(null);
        }}
      />
    </div>
  );
}
