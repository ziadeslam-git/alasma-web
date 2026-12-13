import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import { ApiError, type components } from '@/shared/lib/api';
import { asBlob, multipartOptions } from '@/shared/lib/api/admin';

export type AdminBookDetails = components['schemas']['BookAdminDetailsDto'];
// A pick box needs only these two, whichever list answered.
export type AuthorOption = Pick<components['schemas']['AuthorAdminListItemDto'], 'id' | 'name'>;
export type CategoryNode = components['schemas']['CategoryNodeDto'];
export type PublisherOption = Pick<
  components['schemas']['PublisherAdminListItemDto'],
  'id' | 'name'
>;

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
  const result = await getAdminUploadApiClient().POST('/api/v1/admin/books', {
    ...multipartOptions({ cover: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing created book');

  return result.data;
}

// PUT /api/v1/admin/books/{id} (multipart, with rowVersion). It replaces authors and categories as a whole and never
// touches price, discount, stock or status.
export async function updateAdminBook(id: number, form: FormData): Promise<AdminBookDetails> {
  const result = await getAdminUploadApiClient().PUT('/api/v1/admin/books/{id}', {
    params: { path: { id } },
    ...multipartOptions({ cover: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing updated book');

  return result.data;
}

// The API's largest admin page.
const OPTIONS_PAGE_SIZE = 100;

async function readAllPages<T>(
  getPage: (page: number) => Promise<{ items: T[]; totalPages?: number } | undefined>,
): Promise<T[]> {
  const first = await getPage(1);

  if (!first) return [];

  const rest = await Promise.all(
    Array.from({ length: Math.max((first.totalPages ?? 1) - 1, 0) }, (_, index) =>
      getPage(index + 2),
    ),
  );

  return [first, ...rest].flatMap((result) => result?.items ?? []);
}

// The admin lists need Catalog.Authors / Catalog.Publishers, which a book editor may not hold. Only that refusal falls
// back to the public list (which knows only names that already have a published book).
async function unlessForbidden<T>(
  admin: () => Promise<T[]>,
  fallback: () => Promise<T[]>,
): Promise<T[]> {
  try {
    return await admin();
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 403) return fallback();

    throw cause;
  }
}

// GET /api/v1/admin/authors (every page); GET /api/v1/authors/options on 403.
export function listAuthorOptions(): Promise<AuthorOption[]> {
  const api = getAdminApiClient();

  return unlessForbidden<AuthorOption>(
    () =>
      readAllPages(async (page) => {
        const result = await api.GET('/api/v1/admin/authors', {
          cache: 'no-store',
          params: { query: { page, pageSize: OPTIONS_PAGE_SIZE } },
        });

        return result.data;
      }),
    async () => (await api.GET('/api/v1/authors/options', { cache: 'no-store' })).data ?? [],
  );
}

// GET /api/v1/categories: a tree. The form picks from the flat list of every node.
export async function listCategories(): Promise<CategoryNode[]> {
  const result = await getAdminApiClient().GET('/api/v1/categories', { cache: 'no-store' });

  return result.data ?? [];
}

// GET /api/v1/admin/publishers (every page); GET /api/v1/publishers on 403.
export function listPublishers(): Promise<PublisherOption[]> {
  const api = getAdminApiClient();

  return unlessForbidden<PublisherOption>(
    () =>
      readAllPages(async (page) => {
        const result = await api.GET('/api/v1/admin/publishers', {
          cache: 'no-store',
          params: { query: { page, pageSize: OPTIONS_PAGE_SIZE } },
        });

        return result.data;
      }),
    async () => (await api.GET('/api/v1/publishers', { cache: 'no-store' })).data ?? [],
  );
}
