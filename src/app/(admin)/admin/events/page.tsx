import { Suspense } from 'react';

import { AdminEventsPage } from '@/modules/admin-events';
import { PagesSubNav } from '@/modules/admin-pages';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its page from the URL (useSearchParams), so it sits inside Suspense. The content sub-navigation is
// drawn here, so the events module never imports the pages module.
export default function AdminEventsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminEventsPage subNav={<PagesSubNav current="events" />} />
    </Suspense>
  );
}
