import { Suspense } from 'react';

import { CouponsPage } from '@/modules/admin-pricing';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its search, status and page from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminCouponsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <CouponsPage />
    </Suspense>
  );
}
