'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { listAdminHomeSections, type AdminHomeSection } from '../api/home-sections-api';

type Settled = { data: AdminHomeSection[] | null; error: MappedAdminError | null; key: number };

// One request to GET /admin/home-sections; `reload` runs it again after a save.
export function useHomeSections() {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    listAdminHomeSections()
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
