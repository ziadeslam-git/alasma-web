'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { Subscriber } from '../api/subscribers-api';
import styles from './newsletter.module.css';

const copy = messages.admin.newsletterPage;

// The columns of design/AdmNewsletter.dc.html: select box, email, date, status, actions. The select boxes and the
// delete button are drawn inert and dimmed (no bulk or delete endpoint exists). Addresses are only rendered, never logged.
export function buildSubscriberColumns(): DataTableColumn<Subscriber>[] {
  return [
    {
      cell: () => (
        <input aria-label={copy.selectRow} className={styles.checkbox} disabled type="checkbox" />
      ),
      header: copy.selectRow,
      headerContent: (
        <input aria-label={copy.selectAll} className={styles.checkbox} disabled type="checkbox" />
      ),
      id: 'select',
      isSelection: true,
    },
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
    {
      cell: () => (
        <button
          aria-label={copy.delete}
          className={styles.iconButton}
          disabled
          title={copy.soon}
          type="button"
        >
          <Icon name="trash" size="sm" />
        </button>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
