import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminSearchResult = components['schemas']['AdminSearchDto'];

// The API's own bounds (2 to 100 characters, 1 to 10 rows a group).
export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_MAX_LENGTH = 100;
export const SEARCH_GROUP_LIMIT = 10;

// GET /api/v1/admin/search: a group is null when the user lacks the permission of its admin list. The answer holds
// names, emails and phones: nothing here logs it or keeps it.
export async function searchAdmin(q: string, signal: AbortSignal): Promise<AdminSearchResult> {
  const result = await getAdminApiClient().GET('/api/v1/admin/search', {
    cache: 'no-store',
    params: { query: { limit: SEARCH_GROUP_LIMIT, q } },
    signal,
  });

  if (!result.data) throw new Error('Missing search result');

  return result.data;
}
