import { Suspense } from 'react';

import { AdminPrintsPage } from '@/modules/admin-orders';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The page reads the chosen order from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminPrintsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminPrintsPage />
    </Suspense>
  );
}
