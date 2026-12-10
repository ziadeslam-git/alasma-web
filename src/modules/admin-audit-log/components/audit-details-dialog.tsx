'use client';

import { useCallback } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { formatDateTime } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Modal } from '@/shared/ui/modal';
import { Skeleton } from '@/shared/ui/skeleton';

import { getAuditLog, type AuditItem } from '../api/audit-api';
import { useLoad } from '../hooks/use-load';
import styles from './audit.module.css';

const copy = messages.admin.auditPage;

export type AuditDetailsDialogProps = {
  item: AuditItem;
  onClose: () => void;
};

// The old and new values of one audit row, read when the dialog opens. Values are only rendered as text.
export function AuditDetailsDialog({ item, onClose }: AuditDetailsDialogProps) {
  const load = useCallback(() => getAuditLog(item.id), [item.id]);
  const details = useLoad(load);

  return (
    <Modal
      closeLabel={copy.audit.detailsClose}
      description={formatDateTime(item.createdAt)}
      open
      title={copy.audit.detailsFor}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {details.isLoading ? (
        <Skeleton aria-hidden="true" />
      ) : details.error ? (
        <div className={styles.detailsError} role="alert">
          <p>{getAdminErrorMessage(details.error.messageKey)}</p>
          {details.error.kind === 'not_found' ? null : (
            <Button variant="outline" onClick={details.reload}>
              {copy.audit.detailsRetry}
            </Button>
          )}
        </div>
      ) : details.data && details.data.changes.length > 0 ? (
        <table className={styles.changes}>
          <thead>
            <tr>
              <th scope="col">{copy.audit.field}</th>
              <th scope="col">{copy.audit.oldValue}</th>
              <th scope="col">{copy.audit.newValue}</th>
            </tr>
          </thead>
          <tbody>
            {details.data.changes.map((change) => (
              <tr key={change.field}>
                <th scope="row">{change.field}</th>
                <td dir="auto">{change.oldValue ?? copy.audit.emptyValue}</td>
                <td dir="auto">{change.newValue ?? copy.audit.emptyValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>{copy.audit.noChanges}</p>
      )}
    </Modal>
  );
}
