import { Suspense } from 'react';

import { AdminFrameSkeleton } from '@/modules/admin-shell';
import { AuthorsPage } from '@/modules/admin-taxonomy';

// The list reads its search and page from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminAuthorsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AuthorsPage />
    </Suspense>
  );
}
