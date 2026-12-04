import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminQuote = components['schemas']['QuoteAdminDto'];
export type AdminQuoteList = components['schemas']['PagedResultOfQuoteAdminDto'];
export type QuoteBody = components['schemas']['QuoteRequest'];
export type AdminQuotesQuery = NonNullable<
  paths['/api/v1/admin/quotes']['get']['parameters']['query']
>;
export type BookOption = components['schemas']['BookAdminListItemDto'];

export const QUOTE_TEXT_MAX = 1000;
export const BOOK_OPTIONS_LIMIT = 100;

// GET /api/v1/admin/quotes (Content.Manage + the Marketing.Quotes flag). The frame has no filter, so only the page goes.
export async function listAdminQuotes(query: AdminQuotesQuery): Promise<AdminQuoteList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/quotes', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing quote list');

  return result.data;
}

// POST /api/v1/admin/quotes. 422 quote_reference_not_found / quote_text_invalid.
export async function createAdminQuote(body: QuoteBody): Promise<void> {
  const result = await getAdminApiClient().POST('/api/v1/admin/quotes', { body });

  if (!result.data) throw new Error('Missing created quote');
}

// PUT /api/v1/admin/quotes/{id}: the same body as the create.
export async function updateAdminQuote(id: number, body: QuoteBody): Promise<void> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/quotes/{id}', {
    body,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing updated quote');
}

// DELETE /api/v1/admin/quotes/{id}: permanent (204).
export async function deleteAdminQuote(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/quotes/{id}', { params: { path: { id } } });
}

// GET /api/v1/admin/books: the form's book select. One page of the published books (there is no options endpoint, so a
// shop with more books than the page limit needs one: BACKEND REQUEST).
export async function listBookOptions(): Promise<readonly BookOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books', {
    cache: 'no-store',
    params: { query: { page: 1, pageSize: BOOK_OPTIONS_LIMIT, status: 'Published' } },
  });

  if (!result.data) throw new Error('Missing book list');

  return result.data.items;
}
