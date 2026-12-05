'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { getRequest, type RequestDetails } from '../api/requests-api';

type Settled = { data: RequestDetails | null; error: MappedAdminError | null; key: string };

// One request read again when `reloadCount` changes (after a status or notes change). Nothing here logs the answer.
export function useRequestDetails(id: number, reloadCount: number) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const key = `${id}|${reloadCount}`;

  useEffect(() => {
    let isActive = true;

    getRequest(id)
      .then((data) => {
        if (isActive) setSettled({ data, error: null, key });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), key });
      });

    return () => {
      isActive = false;
    };
  }, [id, key]);

  // The last answer stays while a reload runs, so the open panel does not flash empty.
  return {
    data: settled?.data ?? null,
    error: settled?.key === key ? (settled.error ?? null) : null,
    isLoading: settled === null,
  };
}
