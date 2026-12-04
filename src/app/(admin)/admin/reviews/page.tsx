import { Suspense } from 'react';

import { BooksSubNav } from '@/modules/admin-books';
import { AdminReviewsPage } from '@/modules/admin-reviews';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its status and page from the URL (useSearchParams), so it sits inside Suspense. The books
// sub-navigation is drawn here, so the reviews module never imports the books module.
export default function AdminReviewsRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminReviewsPage subNav={<BooksSubNav current="reviews" />} />
    </Suspense>
  );
}
