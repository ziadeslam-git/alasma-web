'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

type Settled<T> = { data: T | null; error: MappedAdminError | null; key: string };

// One read for a screen: `key` changes (a filter, a reload counter) start a new read. `isLoading` is true until the answer of
// the current key arrives; `data` keeps the last answer meanwhile so a reload does not unmount an open editor. The loader
// result is never logged.
export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let isActive = true;

    load()
      .then((data) => {
        if (isActive) setSettled({ data, error: null, key });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), key });
      });

    return () => {
      isActive = false;
    };
    // `load` is a fresh closure on every render; the key is what says the read changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const isCurrent = settled?.key === key;

  return {
    data: settled?.data ?? null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
  };
}
