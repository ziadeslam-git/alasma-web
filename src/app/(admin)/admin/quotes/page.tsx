import { Suspense } from 'react';

import { BooksSubNav } from '@/modules/admin-books';
import { AdminQuotesPage } from '@/modules/admin-quotes';
import { AdminFrameSkeleton } from '@/modules/admin-shell';

// The list reads its page from the URL (useSearchParams), so it sits inside Suspense. The books sub-navigation is
// drawn here, so the quotes module never imports the books module.
export default function AdminQuotesRoute() {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminQuotesPage subNav={<BooksSubNav current="quotes" />} />
    </Suspense>
  );
}
