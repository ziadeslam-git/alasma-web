import { Suspense } from 'react';

import { OrdersSubNav } from '@/modules/admin-orders';
import { AdminReservationsPage } from '@/modules/admin-reservations';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its page from the URL (useSearchParams), so it sits inside Suspense. The orders sub-navigation is
// drawn here, so the reservations module never imports the orders module.
export default function AdminReservationsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminReservationsPage subNav={<OrdersSubNav current="reservations" />} />
    </Suspense>
  );
}
