import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';
import { asBlob, multipartOptions } from '@/shared/lib/api/admin';

export type AdminBookDetails = components['schemas']['BookAdminDetailsDto'];
export type AuthorOption = components['schemas']['AuthorOptionDto'];
export type CategoryNode = components['schemas']['CategoryNodeDto'];
export type PublisherOption = components['schemas']['PublisherDto'];

// GET /api/v1/admin/books/{id}
export async function getAdminBook(id: number): Promise<AdminBookDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books/{id}', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing admin book');

  return result.data;
}

// POST /api/v1/admin/books (multipart). The form is built by buildBookFormData; the typed body is only a placeholder.
export async function createAdminBook(form: FormData): Promise<AdminBookDetails> {
  const result = await getAdminApiClient().POST('/api/v1/admin/books', {
    ...multipartOptions({ cover: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing created book');

  return result.data;
}

// PUT /api/v1/admin/books/{id} (multipart, with rowVersion). It replaces authors and categories as a whole and never
// touches price, discount, stock or status.
export async function updateAdminBook(id: number, form: FormData): Promise<AdminBookDetails> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/books/{id}', {
    params: { path: { id } },
    ...multipartOptions({ cover: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing updated book');

  return result.data;
}

// GET /api/v1/authors/options
export async function listAuthorOptions(): Promise<AuthorOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/authors/options', { cache: 'no-store' });

  return result.data ?? [];
}

// GET /api/v1/categories: a tree. The form picks from the flat list of every node.
export async function listCategories(): Promise<CategoryNode[]> {
  const result = await getAdminApiClient().GET('/api/v1/categories', { cache: 'no-store' });

  return result.data ?? [];
}

// GET /api/v1/publishers
export async function listPublishers(): Promise<PublisherOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/publishers', { cache: 'no-store' });

  return result.data ?? [];
}
