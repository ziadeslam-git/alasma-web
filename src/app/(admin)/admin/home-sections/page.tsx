import { Suspense } from 'react';

import { AdminHomeSectionsPage } from '@/modules/admin-home-sections';
import { PagesSubNav } from '@/modules/admin-pages';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The content sub-navigation is drawn here, so the home sections module never imports the pages module.
export default function AdminHomeSectionsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminHomeSectionsPage subNav={<PagesSubNav current="home" />} />
    </Suspense>
  );
}
