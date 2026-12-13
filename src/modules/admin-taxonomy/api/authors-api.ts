import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';
import { asBlob, buildFormData, multipartOptions } from '@/shared/lib/api/admin';

export type AdminAuthorListItem = components['schemas']['AuthorAdminListItemDto'];
export type AdminAuthorList = components['schemas']['PagedResultOfAuthorAdminListItemDto'];
export type AdminAuthorDetails = components['schemas']['AuthorAdminDetailsDto'];
export type AdminAuthorsQuery = NonNullable<
  paths['/api/v1/admin/authors']['get']['parameters']['query']
>;
export type AuthorBody = components['schemas']['CreateAuthorRequest'];
export type AuthorUpdateBody = components['schemas']['UpdateAuthorRequest'];

// GET /api/v1/admin/authors
export async function listAdminAuthors(query: AdminAuthorsQuery): Promise<AdminAuthorList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/authors', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing author list');

  return result.data;
}

// GET /api/v1/admin/authors/{id}
export async function getAdminAuthor(id: number): Promise<AdminAuthorDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/authors/{id}', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing author');

  return result.data;
}

// POST /api/v1/admin/authors: JSON without slug, photo or rowVersion (the last write wins).
export async function createAdminAuthor(body: AuthorBody): Promise<AdminAuthorDetails> {
  const result = await getAdminApiClient().POST('/api/v1/admin/authors', { body });

  if (!result.data) throw new Error('Missing created author');

  return result.data;
}

// PUT /api/v1/admin/authors/{id}
export async function updateAdminAuthor(
  id: number,
  body: AuthorUpdateBody,
): Promise<AdminAuthorDetails> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/authors/{id}', {
    body,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing updated author');

  return result.data;
}

// DELETE /api/v1/admin/authors/{id}: 204; 409 authors_has_books when a book still uses the author.
export async function deleteAdminAuthor(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/authors/{id}', { params: { path: { id } } });
}

// POST /api/v1/admin/authors/{id}/photo (multipart: photo). A separate call from the data save.
export async function setAdminAuthorPhoto(id: number, photo: Blob): Promise<AdminAuthorDetails> {
  const form = buildFormData({ photo });
  const result = await getAdminUploadApiClient().POST('/api/v1/admin/authors/{id}/photo', {
    params: { path: { id } },
    ...multipartOptions({ photo: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing author after photo');

  return result.data;
}
