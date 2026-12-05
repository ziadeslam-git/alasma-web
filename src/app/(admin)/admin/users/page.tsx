import { Suspense } from 'react';

import { AdminFrameSkeleton } from '@/modules/admin-shell';
import { AdminUsersPage } from '@/modules/admin-users';

// The list reads its search, role, status and page from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminUsersRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminUsersPage />
    </Suspense>
  );
}
