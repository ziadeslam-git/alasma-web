'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { getUser, type UserDetails } from '../api/users-api';

type Settled = { data: UserDetails | null; error: MappedAdminError | null; key: string };

// One account for the details panel. `reloadCount` lets the panel re-read it after a role or status change.
export function useUserDetails(id: number, reloadCount: number) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const key = `${id}|${reloadCount}`;

  useEffect(() => {
    let isActive = true;

    getUser(id)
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

  const isCurrent = settled?.key === key;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
  };
}
