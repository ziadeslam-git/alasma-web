'use client';

import { useCallback, useEffect, useState } from 'react';

import { getUser } from '@/modules/admin-users';
import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import {
  getCatalog,
  getUserPermissions,
  type CatalogItem,
  type UserPermission,
} from '../api/permissions-api';

export type UserAccess = {
  catalog: CatalogItem[];
  email: string;
  isActive: boolean;
  name: string;
  permissions: UserPermission[];
  role: string;
};

// The three reads of the one-admin screen, together (the account, the catalog, its permissions). `refresh()` reads them
// again WITHOUT blanking the screen; `retry()` is for the error state.
export function useUserAccess(userId: number) {
  const [access, setAccess] = useState<UserAccess | null>(null);
  const [error, setError] = useState<MappedAdminError | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    let isActive = true;

    Promise.all([getUser(userId), getCatalog(), getUserPermissions(userId)])
      .then(([user, catalog, saved]) => {
        if (!isActive) return;

        setAccess({
          catalog,
          email: user.email,
          isActive: user.isActive,
          name: user.name,
          permissions: saved.permissions,
          role: saved.role,
        });
        setError(null);
      })
      .catch((cause: unknown) => {
        if (isActive) setError(mapApiError(cause));
      });

    return () => {
      isActive = false;
    };
  }, [userId, round]);

  const refresh = useCallback(() => setRound((count) => count + 1), []);
  const retry = useCallback(() => {
    setError(null);
    setRound((count) => count + 1);
  }, []);

  return {
    access,
    error: access ? null : error,
    isLoading: access === null && error === null,
    refresh,
    retry,
    setAccess,
  };
}
