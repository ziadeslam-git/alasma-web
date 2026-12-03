import { Suspense } from 'react';

import { AdminPermissionsPage } from '@/modules/admin-permissions';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The history table keeps its page in the URL (useSearchParams), so the screen sits under Suspense.
export default function AdminPermissionsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminPermissionsPage />
    </Suspense>
  );
}
