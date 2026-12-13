'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { getBookRequest, type BookRequestDetails } from '../api/book-requests-api';

type Settled = { data: BookRequestDetails | null; error: MappedAdminError | null; key: string };

// One request, read again when `reloadCount` changes.
export function useBookRequest(id: number, reloadCount: number) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const key = `${id}|${reloadCount}`;

  useEffect(() => {
    let isActive = true;

    getBookRequest(id)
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

  return {
    data: settled?.key === key ? (settled.data ?? null) : null,
    error: settled?.key === key ? (settled.error ?? null) : null,
    isLoading: settled?.key !== key,
  };
}
