import { describe, expect, it } from 'vitest';

import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { filterNav } from '@/modules/admin-shell';

describe('publisher staff menu', () => {
  it('shows only the books and the own requests', () => {
    const hrefs = filterNav({
      features: [],
      permissions: [ADMIN_PERMISSIONS.booksSubmitRequests],
      roles: ['PublisherStaff'],
    }).flatMap((group) => group.items.map((entry) => entry.item.href));

    expect(hrefs).toEqual(['/admin/books', '/admin/book-requests']);
  });
});
