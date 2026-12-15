'use client';

import { useEffect, useState } from 'react';

import { getAdminApiClient } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';

import { hasPermission } from '../permissions';

// The number of publisher-staff requests waiting for the owner (GET /admin/book-requests/counts needs Roles.Manage).
// Only an owner asks; a failed call hides the badge instead of showing a wrong zero.
export function usePendingBookRequests(permissions: readonly string[] | undefined, path: string) {
  const isOwner = hasPermission(permissions ?? [], ADMIN_PERMISSIONS.rolesManage);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (!isOwner) return;

    let isActive = true;

    getAdminApiClient()
      .GET('/api/v1/admin/book-requests/counts', { cache: 'no-store' })
      .then(({ data }) => isActive && setPending(data?.pending ?? 0))
      .catch(() => isActive && setPending(0));

    return () => {
      isActive = false;
    };
    // The path is a dependency on purpose: the count is read again after the owner decides a request and moves on.
  }, [isOwner, path]);

  return isOwner ? pending : 0;
}
