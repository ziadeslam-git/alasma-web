import { Suspense } from 'react';

import { DiscountsPage } from '@/modules/admin-pricing';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its search and page from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminDiscountsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <DiscountsPage />
    </Suspense>
  );
}
