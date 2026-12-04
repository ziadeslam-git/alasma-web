import { Suspense } from 'react';

import { AdminBannersPage } from '@/modules/admin-banners';
import { PagesSubNav } from '@/modules/admin-pages';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The content sub-navigation is drawn here, so the banners module never imports the pages module.
export default function AdminBannersRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminBannersPage subNav={<PagesSubNav current="banners" />} />
    </Suspense>
  );
}
