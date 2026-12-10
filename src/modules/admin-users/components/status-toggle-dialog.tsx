'use client';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { useToast } from '@/shared/ui/toast';

import { setUserStatus } from '../api/users-api';
import { REFUSED_KINDS } from '../lib/user-rules';

const copy = messages.admin.usersPage;

export type ToggleTarget = { id: number; isActive: boolean };

// The confirmation of PATCH /admin/users/{id}/status, shared by the customers page and the team page. A refused answer
// closes the dialog with a toast (and `onDone` reads the list again); a network or server failure keeps it open.
export function StatusToggleDialog({
  onClose,
  onDone,
  target,
}: {
  onClose: () => void;
  onDone: () => void;
  target: ToggleTarget | null;
}) {
  const { show } = useToast();
  const isDisabling = target?.isActive === true;

  async function confirm() {
    if (!target) return;

    const willActivate = !target.isActive;

    try {
      await setUserStatus(target.id, willActivate);
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (!REFUSED_KINDS.includes(mapped.kind)) throw new Error(mapped.messageKey);

      show(getAdminErrorMessage(mapped.messageKey), {
        closeLabel: messages.admin.toastClose,
        kind: 'error',
      });
      onDone();

      return;
    }

    show(willActivate ? copy.enabled : copy.disabled, {
      closeLabel: messages.admin.toastClose,
      kind: 'success',
    });
    onDone();
  }

  return (
    <ConfirmDialog
      confirmLabel={isDisabling ? copy.disableConfirm : copy.enableConfirm}
      description={isDisabling ? copy.disableBody : copy.enableBody}
      open={target !== null}
      title={isDisabling ? copy.disableTitle : copy.enableTitle}
      tone={isDisabling ? 'danger' : 'normal'}
      onConfirm={confirm}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    />
  );
}
