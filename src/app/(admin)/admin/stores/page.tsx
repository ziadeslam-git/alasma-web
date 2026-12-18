import { Suspense } from 'react';

import { AdminStoresPage } from '@/modules/admin-stores';
import { PagesSubNav } from '@/modules/admin-pages';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The content sub-navigation is drawn here, so the stores module never imports the pages module.
export default function AdminStoresRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminStoresPage subNav={<PagesSubNav current="stores" />} />
    </Suspense>
  );
}
