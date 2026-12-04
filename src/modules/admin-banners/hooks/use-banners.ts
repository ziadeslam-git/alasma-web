'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { listAdminBanners, type AdminBanner } from '../api/banners-api';

type Settled = { data: AdminBanner[] | null; error: MappedAdminError | null; key: number };

// One request to GET /admin/banners. The list has no filter and no paging in the frame or the contract, so the URL
// carries nothing; `reload` runs the request again after a save, a delete or a move.
export function useBanners() {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    listAdminBanners()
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
