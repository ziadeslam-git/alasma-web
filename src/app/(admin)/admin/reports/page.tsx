import { Suspense } from 'react';

import { AdminFrameSkeleton } from '@/modules/admin-shell';
import { ReportsPage } from '@/modules/admin-reports';

export default function AdminReportsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <ReportsPage />
    </Suspense>
  );
}
