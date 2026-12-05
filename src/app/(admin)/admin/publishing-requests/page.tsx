import { Suspense } from 'react';

import { AdminPackageRequestsPage } from '@/modules/admin-package-requests';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The page keeps its filters and page in the URL (useSearchParams), so it sits inside Suspense.
export default function AdminPublishingRequestsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminPackageRequestsPage />
    </Suspense>
  );
}
