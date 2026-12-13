'use client';

import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';

// Publisher staff: they may send changes for review but not apply them.
export function useIsBookStaff(): boolean {
  const canSubmit = useCan(ADMIN_PERMISSIONS.booksSubmitRequests);
  const canEdit = useCan(ADMIN_PERMISSIONS.booksEdit);

  return canSubmit && !canEdit;
}
