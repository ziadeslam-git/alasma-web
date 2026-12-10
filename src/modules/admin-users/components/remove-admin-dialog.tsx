'use client';

import messages from '@/i18n/messages/ar.json';
import { ROLES } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { useToast } from '@/shared/ui/toast';

import { changeUserRole } from '../api/users-api';
import { REFUSED_KINDS } from '../lib/user-rules';

const copy = messages.admin.teamPage.remove;

export type RemoveTarget = { id: number; name: string };

// PUT /admin/users/{id}/role with Customer: the account stops being an admin and keeps its orders. The API revokes the
// account's refresh tokens; a token already issued works for up to 5 minutes (the text says so). Refusals (403
// users_role_change_forbidden, 409 users_concurrency_conflict) close the dialog with a toast; other failures keep it.
export function RemoveAdminDialog({
  onClose,
  onDone,
  target,
}: {
  onClose: () => void;
  onDone: () => void;
  target: RemoveTarget | null;
}) {
  const { show } = useToast();

  async function confirm() {
    if (!target) return;

    try {
      await changeUserRole(target.id, ROLES.customer);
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

    show(copy.done, { closeLabel: messages.admin.toastClose, kind: 'success' });
    onDone();
  }

  return (
    <ConfirmDialog
      confirmLabel={copy.confirm}
      description={copy.body}
      open={target !== null}
      title={copy.title}
      tone="danger"
      onConfirm={confirm}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    />
  );
}
