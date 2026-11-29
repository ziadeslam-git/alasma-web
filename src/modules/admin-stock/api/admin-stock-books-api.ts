import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type StockBook = components['schemas']['BookAdminListItemDto'];
export type StockBookList = components['schemas']['PagedResultOfBookAdminListItemDto'];
export type StockBooksQuery = NonNullable<
  paths['/api/v1/admin/books']['get']['parameters']['query']
>;

// GET /api/v1/admin/books with the stock-page filters (q, lowStock, page, pageSize). The row carries stockQuantity
// and lowStockThreshold, so the page never adds anything up.
export async function listStockBooks(query: StockBooksQuery): Promise<StockBookList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing stock book list');

  return result.data;
}

// How many books are at or under their own alert threshold: the API's totalCount of a one-row page.
export async function countLowStockBooks(): Promise<number> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books/low-stock', {
    cache: 'no-store',
    params: { query: { page: 1, pageSize: 1 } },
  });

  if (!result.data) throw new Error('Missing low stock count');

  return result.data.totalCount;
}
