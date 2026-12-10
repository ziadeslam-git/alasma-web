'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDateTime } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AuditItem, EmailItem, EmailStatus } from '../api/audit-api';
import { canRetryRow } from '../lib/log-view';
import styles from './audit.module.css';

const copy = messages.admin.auditPage;
// design .sb2: wt = waiting, ok = sent, no = failed.
const TONE: Record<EmailStatus, string | undefined> = {
  Failed: styles.chipNo,
  Queued: styles.chipWait,
  Sent: styles.chipOk,
};

// The columns of design/AdmAudit.dc.html: time, user, action, target. The frame's details column (old -> new) has no API
// (the list never carries old or new values), so the network address takes its place. Names and ids are only rendered.
export function buildAuditColumns({
  onDetails,
}: {
  onDetails: (item: AuditItem) => void;
}): DataTableColumn<AuditItem>[] {
  return [
    {
      cell: (item) => formatDateTime(item.createdAt),
      header: copy.audit.time,
      id: 'time',
    },
    {
      cell: (item) => <b>{item.userName ?? copy.audit.unknownUser}</b>,
      header: copy.audit.user,
      id: 'user',
      isPrimary: true,
    },
    { cell: (item) => copy.actions[item.action], header: copy.audit.action, id: 'action' },
    {
      cell: (item) => (
        <span className={styles.ltr} dir="ltr">
          {`${item.entity} #${item.entityId}`}
        </span>
      ),
      header: copy.audit.target,
      id: 'target',
    },
    {
      cell: (item) =>
        item.ip ? (
          <span className={styles.ltr} dir="ltr">
            {item.ip}
          </span>
        ) : (
          '—'
        ),
      header: copy.audit.ip,
      id: 'ip',
      priority: 'low',
    },
    {
      cell: (item) => (
        <div className={styles.acts}>
          <button
            aria-label={`${copy.audit.detailsFor}: ${item.entity} #${item.entityId}`}
            className={styles.iconButton}
            title={copy.audit.details}
            type="button"
            onClick={() => onDetails(item)}
          >
            <Icon name="eye" size="sm" />
          </button>
        </div>
      ),
      header: copy.audit.details,
      id: 'details',
      isActions: true,
    },
  ];
}

// The email log (no frame): time, type, the partly masked address as received, status, attempts and the technical error.
export function buildEmailColumns({
  onRetry,
}: {
  onRetry: (item: EmailItem) => void;
}): DataTableColumn<EmailItem>[] {
  return [
    { cell: (item) => formatDateTime(item.createdAt), header: copy.emails.time, id: 'time' },
    {
      cell: (item) => (
        <span className={styles.ltr} dir="ltr">
          {item.type}
        </span>
      ),
      header: copy.emails.type,
      id: 'type',
      isPrimary: true,
    },
    {
      cell: (item) => (
        <span className={styles.ltr} dir="ltr">
          {item.email}
        </span>
      ),
      header: copy.emails.recipient,
      id: 'recipient',
    },
    {
      cell: (item) => (
        <span className={`${styles.chip} ${TONE[item.status]}`}>{copy.status[item.status]}</span>
      ),
      header: copy.emails.status,
      id: 'status',
    },
    {
      cell: (item) => item.attempts,
      header: copy.emails.attempts,
      id: 'attempts',
      priority: 'low',
    },
    {
      cell: (item) =>
        item.error ? (
          <span className={styles.ltr} dir="ltr">
            {item.error}
          </span>
        ) : (
          copy.emails.noError
        ),
      header: copy.emails.error,
      id: 'error',
      priority: 'low',
    },
    {
      cell: (item) =>
        canRetryRow(item) ? (
          <div className={styles.acts}>
            <button
              aria-label={`${copy.emails.retryFor}: ${item.type}`}
              className={styles.iconButton}
              title={copy.emails.retry}
              type="button"
              onClick={() => onRetry(item)}
            >
              <Icon name="mail" size="sm" />
            </button>
          </div>
        ) : null,
      header: copy.emails.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
