import { Suspense } from 'react';

import { AdminNewsletterPage } from '@/modules/admin-newsletter';
import { PagesSubNav } from '@/modules/admin-pages';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The content sub-navigation is drawn here, so the newsletter module never imports the pages module.
export default function AdminNewsletterRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminNewsletterPage subNav={<PagesSubNav current="newsletter" />} />
    </Suspense>
  );
}
