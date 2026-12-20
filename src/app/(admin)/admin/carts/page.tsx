import { Suspense } from 'react';

import { AdminCartsPage } from '@/modules/admin-carts';
import { OrdersSubNav } from '@/modules/admin-orders';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its page and filter from the URL (useSearchParams), so it sits inside Suspense. The orders
// sub-navigation is drawn here, so the carts module never imports the orders module.
export default function AdminCartsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminCartsPage subNav={<OrdersSubNav current="carts" />} />
    </Suspense>
  );
}
