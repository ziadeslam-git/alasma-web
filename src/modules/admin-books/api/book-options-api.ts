import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type BookOption = components['schemas']['BookOptionDto'];

export const BOOK_OPTIONS_PAGE_SIZE = 50;

// GET /api/v1/admin/books/options (Content.Manage or Books.Edit): every live book, drafts included, as { id, title }.
export async function listBookOptions(
  query: { q?: string; page?: number; pageSize?: number } = {},
): Promise<readonly BookOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books/options', {
    cache: 'no-store',
    params: {
      query: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? BOOK_OPTIONS_PAGE_SIZE,
        ...(query.q ? { q: query.q } : {}),
      },
    },
  });

  if (!result.data) throw new Error('Missing book options');

  return result.data.items;
}
