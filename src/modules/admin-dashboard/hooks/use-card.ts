'use client';

import { useEffect, useRef, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

type Settled<Data> = { data: Data | null; error: MappedAdminError | null; token: string };

// What a card gets back; the summary hook result is handed to two components.
export type CardLoad<Data> = {
  data: Data | null;
  error: MappedAdminError | null;
  isLoading: boolean;
  retry: () => void;
};

// One independent request per card. It runs on mount and again whenever `dependency` changes (the range, or the
// refresh counter), or when the card's own retry is pressed. `isLoading` is derived: the last answer belongs to an
// older token, so no state is set before the request. A failure stays inside the card that asked.
export function useCard<Data>(fetcher: () => Promise<Data>, dependency: string) {
  const [retries, setRetries] = useState(0);
  const [settled, setSettled] = useState<Settled<Data> | null>(null);
  const fetcherRef = useRef(fetcher);
  const token = `${dependency}#${retries}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let isActive = true;

    fetcherRef
      .current()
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

  return {
    // While a refresh is in flight the card keeps showing the last answer next to its busy flag.
    data: settled?.data ?? null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    retry: () => setRetries((count) => count + 1),
  };
}
