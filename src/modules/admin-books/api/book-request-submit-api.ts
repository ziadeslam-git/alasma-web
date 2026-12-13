import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';
import { asBlob, multipartOptions, toRowVersion } from '@/shared/lib/api/admin';

import type { BookOptions } from '../hooks/use-book-options';

// What a publisher staff member sends. Every call creates a request; the book changes only when the owner approves it.

type StockBody = components['schemas']['AdjustBookStockRequest'];
type BookStatus = components['schemas']['ChangeBookStatusRequest']['status'];

// POST /api/v1/admin/book-requests (multipart, the same body as creating a book).
export async function submitNewBook(form: FormData): Promise<void> {
  await getAdminUploadApiClient().POST('/api/v1/admin/book-requests', {
    ...multipartOptions({ cover: asBlob(null) }, form),
  });
}

// POST /api/v1/admin/book-requests/books/{bookId}/details (multipart, with rowVersion).
export async function submitBookDetails(bookId: number, form: FormData): Promise<void> {
  await getAdminUploadApiClient().POST('/api/v1/admin/book-requests/books/{bookId}/details', {
    params: { path: { bookId } },
    ...multipartOptions({ cover: asBlob(null) }, form),
  });
}

export async function submitBookPrice(
  bookId: number,
  rowVersion: string,
  price: number,
  discountPercent: number,
  window: { discountEndsAt: string | null; discountStartsAt: string | null },
): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/book-requests/books/{bookId}/price', {
    body: { ...window, discountPercent, price, rowVersion: toRowVersion(rowVersion) },
    params: { path: { bookId } },
  });
}

export async function submitBookStatus(
  bookId: number,
  rowVersion: string,
  status: BookStatus,
): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/book-requests/books/{bookId}/status', {
    body: { rowVersion: toRowVersion(rowVersion), status },
    params: { path: { bookId } },
  });
}

export async function submitStockChange(bookId: number, body: StockBody): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/book-requests/books/{bookId}/stock-adjustments', {
    body,
    params: { path: { bookId } },
  });
}

const PAGE_SIZE = 100;

async function readAll<T>(
  getPage: (page: number) => Promise<{ items: T[]; totalPages?: number } | undefined>,
): Promise<T[]> {
  const items: T[] = [];
  let totalPages = 1;

  for (let page = 1; page <= totalPages; page += 1) {
    const data = await getPage(page);

    items.push(...(data?.items ?? []));
    totalPages = data?.totalPages ?? 1;
  }

  return items;
}

// The pick lists a staff member may read (GET /admin/.../options): the admin lists answer them 403.
export async function listStaffBookOptions(): Promise<BookOptions> {
  const api = getAdminApiClient();
  const query = (page: number) => ({
    cache: 'no-store' as const,
    params: { query: { page, pageSize: PAGE_SIZE } },
  });
  const [authors, categories, publishers] = await Promise.all([
    readAll(async (page) => (await api.GET('/api/v1/admin/authors/options', query(page))).data),
    readAll(async (page) => (await api.GET('/api/v1/admin/categories/options', query(page))).data),
    readAll(async (page) => (await api.GET('/api/v1/admin/publishers/options', query(page))).data),
  ]);
  const names = new Map(categories.map((item) => [item.id, item.name]));

  return {
    authors,
    categories: categories.map((item) => {
      const parent = item.parentId == null ? undefined : names.get(item.parentId);

      return { id: item.id, name: parent ? `${parent} / ${item.name}` : item.name };
    }),
    publishers,
  };
}
