'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminEvent } from '../api/events-api';
import { eventStatusOf, type EventStatusKey } from '../lib/event-form';
import styles from './events.module.css';

const copy = messages.admin.eventsPage;

const chipClass: Record<EventStatusKey, string> = {
  draft: styles.chipGray ?? '',
  published: styles.chipOk ?? '',
  upcoming: styles.chipIn ?? '',
};

export type EventHandlers = {
  onDelete: (event: AdminEvent) => void;
  onEdit: (event: AdminEvent) => void;
};

// The date stays on one line; the place may wrap under it.
function dateOf(event: AdminEvent) {
  return (
    <>
      <span className={styles.nowrap}>{formatDate(event.startsAt)}</span>
      {event.location ? ` · ${event.location}` : null}
    </>
  );
}

// The columns of design/AdmEvents.dc.html. The API has only events (no news), so every row's type is «حدث». Delete is
// not a separate action in the frame's wording but its second button.
export function buildEventColumns(handlers: EventHandlers): DataTableColumn<AdminEvent>[] {
  return [
    {
      cell: (event) => <b>{event.title}</b>,
      header: copy.columns.title,
      id: 'title',
    },
    {
      cell: (item) => (item.kind === 'News' ? copy.typeOptions.news : copy.typeOptions.event),
      header: copy.columns.type,
      id: 'type',
    },
    { cell: (event) => dateOf(event), header: copy.columns.date, id: 'date' },
    {
      cell: (event) => {
        const status = eventStatusOf(event);

        return <span className={`${styles.chip} ${chipClass[status]}`}>{copy.status[status]}</span>;
      },
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (event) => (
        <>
          <button
            aria-label={`${copy.edit}: ${event.title}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onEdit(event)}
          >
            <Icon name="settings" size="sm" />
          </button>
          <button
            aria-label={`${copy.delete}: ${event.title}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onDelete(event)}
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
}
