import { Suspense } from 'react';

import { AdminBooksPage } from '@/modules/admin-books';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its filters from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminBooksRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminBooksPage />
    </Suspense>
  );
}
