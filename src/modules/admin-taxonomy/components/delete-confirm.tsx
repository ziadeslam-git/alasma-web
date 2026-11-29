'use client';

import messages from '@/i18n/messages/ar.json';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';

import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;

export type DeleteConfirmProps = {
  blocked: string | null;
  name: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
  onDismissBlocked: () => void;
};

// The confirm step of a delete, and the reason when the API refuses (the item is still in use).
export function DeleteConfirm({
  blocked,
  name,
  onCancel,
  onConfirm,
  onDismissBlocked,
}: DeleteConfirmProps) {
  return (
    <>
      {blocked ? (
        <div className={styles.blocked} role="alert">
          <b>{copy.deleteBlockedTitle}</b>
          <span>{blocked}</span>
          <button className={styles.iconButton} onClick={onDismissBlocked} type="button">
            <span aria-hidden="true">×</span>
            <span className={styles.srOnly}>{messages.admin.toastClose}</span>
          </button>
        </div>
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.confirmDelete}
        description={copy.confirmDeleteBody}
        open={name !== null}
        title={copy.confirmDeleteTitle.replace('{name}', name ?? '')}
        tone="danger"
        onConfirm={onConfirm}
        onOpenChange={(open) => {
          if (!open) onCancel();
        }}
      />
    </>
  );
}
