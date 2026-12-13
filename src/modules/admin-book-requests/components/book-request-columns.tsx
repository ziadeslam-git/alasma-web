'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { BookRequest } from '../api/book-requests-api';
import styles from './book-requests.module.css';
import { BookRequestStatusChip } from './status-chip';

const copy = messages.admin.bookRequestsPage;

// The book (title), the kind of change, the publisher, who sent it, when, the status and the view button.
export function buildBookRequestColumns(
  onView: (request: BookRequest) => void,
): DataTableColumn<BookRequest>[] {
  return [
    {
      cell: (request) => (
        <div>
          <b>{request.title}</b>
          <small className={styles.sub}>{copy.kind[request.kind]}</small>
        </div>
      ),
      header: copy.columns.book,
      id: 'book',
      isPrimary: true,
    },
    {
      cell: (request) => request.publisherName,
      header: copy.columns.publisher,
      id: 'publisher',
      priority: 'low',
    },
    { cell: (request) => request.staffName, header: copy.columns.staff, id: 'staff' },
    {
      cell: (request) => formatDate(request.createdAt),
      header: copy.columns.date,
      id: 'date',
      priority: 'low',
    },
    {
      cell: (request) => <BookRequestStatusChip status={request.status} />,
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (request) => (
        <div className={styles.acts}>
          <button
            aria-label={`${copy.view}: ${request.title}`}
            className={styles.iconButton}
            type="button"
            onClick={() => onView(request)}
          >
            <Icon name="eye" size="sm" />
          </button>
        </div>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
