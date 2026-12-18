'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { listAdminStores, type AdminStore } from '../api/stores-admin-api';

type Settled = { data: AdminStore[] | null; error: MappedAdminError | null; key: number };

// One request to GET /admin/stores; `reload` runs it again after a save.
export function useStores() {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    listAdminStores()
      .then((data) => {
        if (isActive) setSettled({ data, error: null, key: reloadCount });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), key: reloadCount });
      });

    return () => {
      isActive = false;
    };
  }, [reloadCount]);

  const isCurrent = settled?.key === reloadCount;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
  };
}
