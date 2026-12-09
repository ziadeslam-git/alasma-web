'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { BOOK_COVER_SIZES_THUMB, BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';

import type { AdminReservation, ReservationStatus } from '../api/reservations-api';
import styles from './reservations.module.css';

const copy = messages.admin.reservationsPage;

const chipClass: Record<ReservationStatus, string> = {
  Active: styles.chipOk ?? '',
  Cancelled: styles.chipNo ?? '',
  Expired: styles.chipGray ?? '',
  Fulfilled: styles.chipIn ?? '',
};

export type ReservationHandlers = {
  onCancel: (reservation: AdminReservation) => void;
  onEdit: (reservation: AdminReservation) => void;
  onFulfill: (reservation: AdminReservation) => void;
};

// An e-mail may break after the "@" when the column is tight, so the actions are never pushed out of the panel.
function breakableEmail(email: string) {
  const [name = '', domain] = email.split('@');

  if (domain === undefined) return email;

  return (
    <>
      {name}@<wbr />
      {domain}
    </>
  );
}

// The date stays on one line; the word before it may wrap above it, so the column is narrow.
function withDate(template: string, date: string) {
  const [before = '', after = ''] = template.split('{date}');

  return (
    <>
      {before}
      <span className={styles.nowrap}>{date}</span>
      {after}
    </>
  );
}

function durationOf(reservation: AdminReservation) {
  if (reservation.status === 'Active') {
    return withDate(copy.expiresOn, formatDate(reservation.expiresAt));
  }

  if (reservation.status === 'Expired') {
    return withDate(copy.expiredOn, formatDate(reservation.expiresAt));
  }

  return copy.noDate;
}

// The columns of design/AdmReservations.dc.html. The line under the title is the authors, the customer is the name with the e-mail under it. The edit button opens
// the quantity/duration dialog of an active reservation. Fulfil is not in the frame: the task asks for status-change actions and the API has `fulfill`.
export function buildReservationColumns(
  handlers: ReservationHandlers,
): DataTableColumn<AdminReservation>[] {
  return [
    {
      cell: (reservation) => (
        <div className={styles.cellBook}>
          <span className={styles.thumb}>
            <BookCover
              as="div"
              sizes={BOOK_COVER_SIZES_THUMB}
              title={reservation.bookTitle}
              variantKey={String(reservation.bookId)}
            />
          </span>
          <div>
            <b>{reservation.bookTitle}</b>
            {reservation.authorNames && reservation.authorNames.length > 0 ? (
              <span className={styles.muted}>
                {reservation.authorNames.join(messages.catalog.authorSeparator)}
              </span>
            ) : null}
          </div>
        </div>
      ),
      header: copy.columns.book,
      id: 'book',
    },
    {
      cell: (reservation) => (
        <div className={styles.cellCustomer}>
          <b>{reservation.customerName}</b>
          <span className={styles.muted} dir="ltr">
            {breakableEmail(reservation.customerEmail)}
          </span>
        </div>
      ),
      header: copy.columns.customer,
      id: 'customer',
    },
    {
      cell: (reservation) => formatNumber(reservation.quantity),
      header: copy.columns.quantity,
      id: 'quantity',
    },
    {
      cell: (reservation) => durationOf(reservation),
      header: copy.columns.duration,
      id: 'duration',
    },
    {
      cell: (reservation) => (
        <span className={`${styles.chip} ${chipClass[reservation.status]}`}>
          {copy.status[reservation.status]}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (reservation) => {
        const isActive = reservation.status === 'Active';

        return (
          <>
            <button
              aria-label={`${copy.edit}: ${reservation.bookTitle}`}
              className={styles.iconButton}
              disabled={!isActive}
              type="button"
              onClick={() => handlers.onEdit(reservation)}
            >
              <Icon name="settings" size="sm" />
            </button>
            <button
              aria-label={`${copy.fulfill}: ${reservation.bookTitle}`}
              className={styles.iconButton}
              disabled={!isActive}
              type="button"
              onClick={() => handlers.onFulfill(reservation)}
            >
              <Icon name="check" size="sm" />
            </button>
            <button
              aria-label={`${copy.cancel}: ${reservation.bookTitle}`}
              className={styles.iconButton}
              disabled={!isActive}
              type="button"
              onClick={() => handlers.onCancel(reservation)}
            >
              <Icon name="x" size="sm" />
            </button>
          </>
        );
      },
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
