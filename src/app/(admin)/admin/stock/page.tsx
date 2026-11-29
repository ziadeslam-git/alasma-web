import { Suspense } from 'react';

import { BooksSubNav } from '@/modules/admin-books';
import { AdminFrameSkeleton } from '@/modules/admin-shell';
import { AdminStockPage } from '@/modules/admin-stock';

// The stock page reads its filters from the URL (useSearchParams), so it sits inside Suspense. The books
// sub-navigation is drawn here, so the stock module never imports the books module.
export default function AdminStockRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminStockPage subNav={<BooksSubNav current="stock" />} />
    </Suspense>
  );
}
