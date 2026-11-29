'use client';

import { useCallback, useState } from 'react';

import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';

// Delete with a confirm step. A refusal of the API (409 authors_has_books ...) closes the confirm and shows the
// API's own reason in Arabic: the generic "failed, try again" of the dialog would hide why a retry can not work.
export function useDeleteFlow<Item extends { id: number }>(
  remove: (id: number) => Promise<void>,
  onDeleted: () => void,
) {
  const [target, setTarget] = useState<Item | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);

  const confirm = useCallback(async () => {
    if (!target) return;

    try {
      await remove(target.id);
      setTarget(null);
      onDeleted();
    } catch (cause) {
      setTarget(null);
      setBlocked(getAdminErrorMessage(mapApiError(cause).messageKey));
    }
  }, [onDeleted, remove, target]);

  return {
    blocked,
    confirm,
    dismissBlocked: () => setBlocked(null),
    target,
    ask: (item: Item) => {
      setBlocked(null);
      setTarget(item);
    },
    cancel: () => setTarget(null),
  };
}
