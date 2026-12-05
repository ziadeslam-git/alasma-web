'use client';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { useToast } from '@/shared/ui/toast';

// Answers that mean the call was understood and refused: a toast says why. Anything else (network, server) is rethrown
// by `guard` so a confirm dialog stays open and the owner can try again.
const REFUSED_KINDS = ['forbidden', 'business', 'conflict', 'not_found', 'validation'];

export function useNotify() {
  const { show } = useToast();
  const closeLabel = messages.admin.toastClose;

  function ok(text: string) {
    show(text, { closeLabel, kind: 'success' });
  }

  function fail(cause: unknown) {
    show(getAdminErrorMessage(mapApiError(cause).messageKey), { closeLabel, kind: 'error' });
  }

  // Runs a call for a ConfirmDialog: success toast, a refusal toast (the dialog closes), or a throw (it stays open).
  async function guard(run: () => Promise<void>, okText: string): Promise<void> {
    try {
      await run();
    } catch (cause) {
      if (!REFUSED_KINDS.includes(mapApiError(cause).kind)) throw cause;

      fail(cause);

      return;
    }

    ok(okText);
  }

  return { fail, guard, ok };
}
