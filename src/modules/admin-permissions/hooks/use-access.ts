'use client';

import { useCallback, useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import {
  getCatalog,
  getRoleFeatures,
  getRolePermissions,
  type CatalogItem,
  type FeatureSwitch,
  type RolePermission,
} from '../api/permissions-api';

export type Access = {
  catalog: CatalogItem[];
  features: FeatureSwitch[];
  permissions: RolePermission[];
};

// The three reads of the screen, together. `refresh()` reads them again WITHOUT blanking the screen (a switch that
// just saved changes the state of its feature, and the other way round); `retry()` is for the error state.
export function useAccess() {
  const [access, setAccess] = useState<Access | null>(null);
  const [error, setError] = useState<MappedAdminError | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    let isActive = true;

    Promise.all([getCatalog(), getRolePermissions(), getRoleFeatures()])
      .then(([catalog, permissions, features]) => {
        if (!isActive) return;

        setAccess({ catalog, features, permissions });
        setError(null);
      })
      .catch((cause: unknown) => {
        if (isActive) setError(mapApiError(cause));
      });

    return () => {
      isActive = false;
    };
  }, [round]);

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
