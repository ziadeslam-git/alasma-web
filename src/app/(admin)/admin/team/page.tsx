import { Suspense } from 'react';

import { AdminFrameSkeleton } from '@/modules/admin-shell';
import { AdminTeamPage } from '@/modules/admin-users';

// The list reads its search, role, status and page from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminTeamRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminTeamPage />
    </Suspense>
  );
}
