import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminPageListItem = components['schemas']['StaticPageListItemDto'];
export type AdminPage = components['schemas']['StaticPageDto'];
export type AdminPageInput = components['schemas']['UpdatePageRequest'];

// GET /api/v1/admin/pages (Pages.Manage): the static pages with their last update.
export async function listAdminPages(): Promise<AdminPageListItem[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/pages', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing pages');

  return result.data;
}

// GET /api/v1/admin/pages/{key}: the page as stored (title and html body).
export async function getAdminPage(key: string): Promise<AdminPage> {
  const result = await getAdminApiClient().GET('/api/v1/admin/pages/{key}', {
    cache: 'no-store',
    params: { path: { key } },
  });

  if (!result.data) throw new Error('Missing page');

  return result.data;
}

// PUT /api/v1/admin/pages/{key}: no rowVersion, so the last write wins. The answer is the page as the server stored it:
// the backend sanitizes the body, so it can differ from what was sent.
export async function updateAdminPage(key: string, input: AdminPageInput): Promise<AdminPage> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/pages/{key}', {
    body: input,
    params: { path: { key } },
  });

  if (!result.data) throw new Error('Missing saved page');

  return result.data;
}
