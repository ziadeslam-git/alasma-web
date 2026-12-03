import { Suspense } from 'react';

import { BundlesPage } from '@/modules/admin-bundles';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its search, status and page from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminBundlesRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <BundlesPage />
    </Suspense>
  );
}
