import { Suspense } from 'react';

import { AdminPackagesPage } from '@/modules/admin-packages';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The page keeps its view and section filter in the URL (useSearchParams), so it sits inside Suspense.
export default function AdminPackagesRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminPackagesPage />
    </Suspense>
  );
}
