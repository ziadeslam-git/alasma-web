import { Suspense } from 'react';

import { AdminAuditLogPage } from '@/modules/admin-audit-log';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The page keeps its view, filters and page in the URL (useSearchParams), so it sits inside Suspense.
export default function AdminAuditLogRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminAuditLogPage />
    </Suspense>
  );
}
