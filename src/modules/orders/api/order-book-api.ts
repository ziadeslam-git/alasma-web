import { getApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type OrderBook = components['schemas']['BookCardDto'];

const QUERY_MAX_LENGTH = 100;
const PAGE_SIZE = 20;

// An order line carries the book's id but no slug and no cover, and the API has no public "book by id". So the store
// search is asked for the title, and only the row with the same id counts. A removed or renamed book gives null.
export async function findOrderBook(bookId: number, title: string): Promise<OrderBook | null> {
  const result = await getApiClient().GET('/api/v1/books', {
    params: { query: { page: 1, pageSize: PAGE_SIZE, q: title.slice(0, QUERY_MAX_LENGTH) } },
  });

  return result.data?.items.find((book) => book.id === bookId) ?? null;
}
