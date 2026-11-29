import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminBookListItem = components['schemas']['BookAdminListItemDto'];
export type AdminBookList = components['schemas']['PagedResultOfBookAdminListItemDto'];
export type AdminBookStatus = components['schemas']['BookStatus'];
export type AdminBooksQuery = NonNullable<
  paths['/api/v1/admin/books']['get']['parameters']['query']
>;

// GET /api/v1/admin/books. `query` is already in the API's shape (see toAdminBooksQuery).
export async function listAdminBooks(query: AdminBooksQuery): Promise<AdminBookList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing admin book list');

  return result.data;
}

// GET /api/v1/admin/books/low-stock: the books at or under their own alert threshold.
export async function listAdminLowStockBooks(query: { page: number; pageSize: number }) {
  const result = await getAdminApiClient().GET('/api/v1/admin/books/low-stock', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing low stock list');

  return result.data;
}

// How many books match a filter: one request for one row, only totalCount is read. It backs the summary cards, so
// no number is computed in the browser.
export async function countAdminBooks(
  filter: Pick<AdminBooksQuery, 'status'> | 'lowStock',
): Promise<number> {
  const list =
    filter === 'lowStock'
      ? await listAdminLowStockBooks({ page: 1, pageSize: 1 })
      : await listAdminBooks({ ...filter, page: 1, pageSize: 1 });

  return list.totalCount;
}
