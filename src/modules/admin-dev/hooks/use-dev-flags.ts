'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { listDevFlags, type DevFlag } from '../api/dev-flags-api';

type Settled = { data: DevFlag[] | null; error: MappedAdminError | null; token: string };

// One request per reload token (a saved switch bumps `reloadKey`, so the list shows what the server now holds).
// `isLoading` is derived: the last answer belongs to an older token, so the list never flashes empty on a reload.
export function useDevFlags(reloadKey: number) {
  const [retries, setRetries] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const token = `${reloadKey}:${retries}`;

  useEffect(() => {
    let isActive = true;

    listDevFlags()
      .then((data) => {
        if (isActive) setSettled({ data, error: null, token });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), token });
      });

    return () => {
      isActive = false;
    };
  }, [token]);

  const isCurrent = settled?.token === token;
  // Keep showing the previous list while a reload is in flight.
  const shown = settled?.error ? null : (settled?.data ?? null);

  return {
    data: shown,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: settled === null,
    retry: () => setRetries((count) => count + 1),
  };
}
