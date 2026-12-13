import { Suspense } from 'react';

import { SettingsPage } from '@/modules/admin-settings';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The screen reads the opening tab from the URL (useSearchParams), so it sits inside Suspense.
export default function AdminSettingsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <SettingsPage />
    </Suspense>
  );
}
