'use client';

import { useEffect, useRef, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

type Settled<Data> = { data: Data | null; error: MappedAdminError | null; round: number };

// One request on mount and on every `reload()`. `isLoading` is derived (the last answer belongs to an older round),
// so no state is set inside the effect before the request.
export function useLoad<Data>(fetcher: () => Promise<Data>, externalRound = 0) {
  const [reloads, setRound] = useState(0);
  const round = reloads + externalRound;
  const [settled, setSettled] = useState<Settled<Data> | null>(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let isActive = true;

    fetcherRef
      .current()
      .then((data) => {
        if (isActive) setSettled({ data, error: null, round });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), round });
      });

    return () => {
      isActive = false;
    };
  }, [round]);

  const isCurrent = settled?.round === round;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    reload: () => setRound((count) => count + 1),
  };
}
