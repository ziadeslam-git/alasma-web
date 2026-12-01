import { Suspense } from 'react';

import { DashboardPage } from '@/modules/admin-dashboard';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The dashboard keeps its range in the URL (useSearchParams), so it sits inside Suspense.
export default function AdminHomePage() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <DashboardPage />
    </Suspense>
  );
}
