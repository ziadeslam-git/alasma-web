'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { listPublisherStaff, type PublisherStaff } from '../api/publisher-staff-api';

type Settled = { data: PublisherStaff[] | null; error: MappedAdminError | null; round: number };

// One read of the list on mount and on every `reload()`; `isLoading` is derived from the last answer's round.
export function usePublisherStaff() {
  const [round, setRound] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    let isActive = true;

    listPublisherStaff()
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
