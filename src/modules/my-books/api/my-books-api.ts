import { getApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type MyBook = components['schemas']['MyBookDto'];
export type MyBooksPage = components['schemas']['PagedResultOfMyBookDto'];

// The API caps the page at 48 books.
export const MY_BOOKS_PAGE_SIZE = 48;

// The books of the customer's Delivered orders whose payment is Approved, newest purchase first (GET /me/books).
export async function getMyBooks(page = 1): Promise<MyBooksPage> {
  const result = await getApiClient().GET('/api/v1/me/books', {
    params: { query: { page, pageSize: MY_BOOKS_PAGE_SIZE } },
    cache: 'no-store',
  });
  if (!result.data) throw new Error('Missing my books response');
  return result.data;
}
