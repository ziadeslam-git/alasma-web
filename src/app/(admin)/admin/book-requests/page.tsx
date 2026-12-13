import { Suspense } from 'react';

import { AdminBookRequestsPage } from '@/modules/admin-book-requests';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The page keeps its filters and page in the URL (useSearchParams), so it sits inside Suspense.
export default function AdminBookRequestsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminBookRequestsPage />
    </Suspense>
  );
}
