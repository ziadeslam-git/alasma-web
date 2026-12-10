'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { RequestListItem } from '../api/requests-api';
import styles from './requests.module.css';
import { StatusChip } from './status-chip';

const copy = messages.admin.requestsPage;

// The columns of design/AdmManuscripts.dc.html: select box, author, type, date, status and the actions. The package is
// one more column (the filter needs it); the work title sits under the author. The select boxes feed the bulk move and
// the reply button opens the request, where the reply box is. Names are only rendered, never logged.
export function buildRequestColumns({
  isAllSelected,
  isSelected,
  onToggle,
  onToggleAll,
  onView,
}: {
  isAllSelected: boolean;
  isSelected: (id: number) => boolean;
  onToggle: (id: number) => void;
  onToggleAll: () => void;
  onView: (request: RequestListItem) => void;
}): DataTableColumn<RequestListItem>[] {
  return [
    {
      cell: (request) => (
        <input
          aria-label={`${copy.selectRow}: ${request.authorName}`}
          checked={isSelected(request.id)}
          className={styles.checkbox}
          type="checkbox"
          onChange={() => onToggle(request.id)}
        />
      ),
      header: copy.selectRow,
      headerContent: (
        <input
          aria-label={copy.selectAll}
          checked={isAllSelected}
          className={styles.checkbox}
          type="checkbox"
          onChange={onToggleAll}
        />
      ),
      id: 'select',
      isSelection: true,
    },
    {
      cell: (request) => (
        <div>
          <b>{request.authorName}</b>
          <small className={styles.sub}>{request.workTitle}</small>
        </div>
      ),
      header: copy.columns.author,
      id: 'author',
      isPrimary: true,
    },
    { cell: (request) => request.manuscriptTypeName, header: copy.columns.type, id: 'type' },
    {
      cell: (request) => request.package.title,
      header: copy.columns.package,
      id: 'package',
      priority: 'low',
    },
    { cell: (request) => formatDate(request.createdAt), header: copy.columns.date, id: 'date' },
    {
      cell: (request) => <StatusChip status={request.status} />,
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (request) => (
        <div className={styles.acts}>
          <button
            aria-label={`${copy.actions.view}: ${request.authorName}`}
            className={styles.iconButton}
            type="button"
            onClick={() => onView(request)}
          >
            <Icon name="eye" size="sm" />
          </button>
          <button
            aria-label={`${copy.actions.reply}: ${request.authorName}`}
            className={styles.iconButton}
            title={copy.actions.reply}
            type="button"
            onClick={() => onView(request)}
          >
            <Icon name="mail" size="sm" />
          </button>
        </div>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
