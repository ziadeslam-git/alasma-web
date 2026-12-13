import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';
import { asBlob, buildFormData, multipartOptions, toRowVersion } from '@/shared/lib/api/admin';

import type { AdminBookDetails } from './admin-book-form-api';

export type BookStatus = components['schemas']['ChangeBookStatusRequest']['status'];
export type AdminBookImage = components['schemas']['BookAdminImageDto'];

export const BOOK_STATUSES = ['Draft', 'Published', 'Hidden', 'OutOfPrint'] as const;
// BookImageRules.MaxImagesPerBook in the backend: the 9th image is refused with 422 books_images_limit.
export const MAX_BOOK_IMAGES = 8;
export const MAX_ALT_TEXT = 200;

// PATCH /api/v1/admin/books/{id}/status. The answer is the whole book, with its new rowVersion.
export async function changeAdminBookStatus(
  id: number,
  rowVersion: string,
  status: BookStatus,
): Promise<AdminBookDetails> {
  const result = await getAdminApiClient().PATCH('/api/v1/admin/books/{id}/status', {
    body: { rowVersion: toRowVersion(rowVersion), status },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing book after status change');

  return result.data;
}

// PATCH /api/v1/admin/books/{id}/price. The price change is audited by the backend.
export async function changeAdminBookPrice(
  id: number,
  rowVersion: string,
  price: number,
  discountPercent: number,
  window: { discountEndsAt: string | null; discountStartsAt: string | null } = {
    discountEndsAt: null,
    discountStartsAt: null,
  },
): Promise<AdminBookDetails> {
  // The window is always sent: null on both sides clears a schedule, so a plain discount never keeps an old one.
  const result = await getAdminApiClient().PATCH('/api/v1/admin/books/{id}/price', {
    body: { ...window, discountPercent, price, rowVersion: toRowVersion(rowVersion) },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing book after price change');

  return result.data;
}

// DELETE /api/v1/admin/books/{id}: soft delete, no body and no rowVersion (204).
export async function deleteAdminBook(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/books/{id}', { params: { path: { id } } });
}

// POST /api/v1/admin/books/{id}/restore: answers only { id }, so the caller reads the book again.
export async function restoreAdminBook(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/books/{id}/restore', { params: { path: { id } } });
}

// POST /api/v1/admin/books/{id}/images (multipart: image + altText). One file per call.
export async function addAdminBookImage(
  id: number,
  image: Blob,
  altText: string,
): Promise<AdminBookImage> {
  const form = buildFormData({ altText: altText.trim() || null, image });
  const result = await getAdminUploadApiClient().POST('/api/v1/admin/books/{id}/images', {
    params: { path: { id } },
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing created image');

  return result.data;
}

// DELETE /api/v1/admin/books/{id}/images/{imageId} (204)
export async function removeAdminBookImage(id: number, imageId: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/books/{id}/images/{imageId}', {
    params: { path: { id, imageId } },
  });
}

// PUT /api/v1/admin/books/{id}/images/order: the body lists EVERY image id of the book, in the new order.
export async function reorderAdminBookImages(id: number, imageIds: number[]): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/books/{id}/images/order', {
    body: { imageIds },
    params: { path: { id } },
  });
}
