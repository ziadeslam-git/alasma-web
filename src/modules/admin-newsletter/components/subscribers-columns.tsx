'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { Subscriber } from '../api/subscribers-api';
import styles from './newsletter.module.css';

const copy = messages.admin.newsletterPage;

export type SubscriberColumnOptions = {
  // Without Users.Manage the select boxes and the delete button are not drawn.
  canDelete: boolean;
  selected: ReadonlySet<number>;
  rows: readonly Subscriber[];
  onToggle: (id: number) => void;
  onToggleAll: (isChecked: boolean) => void;
  onDelete: (subscriber: Subscriber) => void;
};

// The columns of design/AdmNewsletter.dc.html: select box, email, date, status, actions. Selection and delete need
// Users.Manage. Addresses are only rendered, never logged.
export function buildSubscriberColumns(
  options: SubscriberColumnOptions,
): DataTableColumn<Subscriber>[] {
  const { canDelete, onDelete, onToggle, onToggleAll, rows, selected } = options;
  const isAll = rows.length > 0 && rows.every((row) => selected.has(row.id));
  const selection: DataTableColumn<Subscriber>[] = canDelete
    ? [
        {
          cell: (subscriber) => (
            <input
              aria-label={copy.selectRow}
              checked={selected.has(subscriber.id)}
              className={styles.checkbox}
              type="checkbox"
              onChange={() => onToggle(subscriber.id)}
            />
          ),
          header: copy.selectRow,
          headerContent: (
            <input
              aria-label={copy.selectAll}
              checked={isAll}
              className={styles.checkbox}
              type="checkbox"
              onChange={(event) => onToggleAll(event.target.checked)}
            />
          ),
          id: 'select',
          isSelection: true,
          isSelectionInCard: true,
        },
      ]
    : [];

  return [
    ...selection,
    {
      cell: (subscriber) => (
        <span className={styles.email} dir="ltr">
          {subscriber.email}
        </span>
      ),
      header: copy.columns.email,
      id: 'email',
    },
    {
      cell: (subscriber) => formatDate(subscriber.subscribedAt),
      header: copy.columns.date,
      id: 'date',
    },
    {
      cell: (subscriber) => (
        <span className={`${styles.chip} ${subscriber.isActive ? styles.chipOk : styles.chipGray}`}>
          {subscriber.isActive ? copy.status.Active : copy.status.Unsubscribed}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    ...(canDelete
      ? [
          {
            cell: (subscriber: Subscriber) => (
              <button
                aria-label={`${copy.delete}: ${subscriber.email}`}
                className={styles.iconButton}
                type="button"
                onClick={() => onDelete(subscriber)}
              >
                <Icon name="trash" size="sm" />
              </button>
            ),
            header: copy.columns.actions,
            id: 'actions',
            isActions: true,
          },
        ]
      : []),
  ];
}
