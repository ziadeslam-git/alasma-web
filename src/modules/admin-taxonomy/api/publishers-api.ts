import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminPublisher = components['schemas']['PublisherAdminListItemDto'];
export type AdminPublisherList = components['schemas']['PagedResultOfPublisherAdminListItemDto'];
export type AdminPublishersQuery = NonNullable<
  paths['/api/v1/admin/publishers']['get']['parameters']['query']
>;
export type PublisherBody = components['schemas']['CreatePublisherRequest'];

// GET /api/v1/admin/publishers. There is no GET by id: the form is filled from the row of this list.
export async function listAdminPublishers(
  query: AdminPublishersQuery,
): Promise<AdminPublisherList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/publishers', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing publisher list');

  return result.data;
}

// POST /api/v1/admin/publishers: 409 publishers_own_taken when another publisher is already the own house.
export async function createAdminPublisher(body: PublisherBody): Promise<AdminPublisher> {
  const result = await getAdminApiClient().POST('/api/v1/admin/publishers', { body });

  if (!result.data) throw new Error('Missing created publisher');

  return result.data;
}

// PUT /api/v1/admin/publishers/{id}
export async function updateAdminPublisher(
  id: number,
  body: PublisherBody,
): Promise<AdminPublisher> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/publishers/{id}', {
    body,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing updated publisher');

  return result.data;
}

// DELETE /api/v1/admin/publishers/{id}: 409 publishers_has_books.
export async function deleteAdminPublisher(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/publishers/{id}', {
    params: { path: { id } },
  });
}
