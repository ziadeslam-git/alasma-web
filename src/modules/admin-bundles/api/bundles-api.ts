import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';
import { asBlob, multipartOptions } from '@/shared/lib/api/admin';

export type AdminBundle = components['schemas']['BundleAdminListItemDto'];
export type AdminBundleDetails = components['schemas']['BundleAdminDetailsDto'];
export type AdminBundleList = components['schemas']['PagedResultOfBundleAdminListItemDto'];
export type BundlePricingType = components['schemas']['PricingType'];
export type BundleStatusFilter = components['schemas']['BundleStatusFilter'];
export type AdminBundlesQuery = NonNullable<
  paths['/api/v1/admin/bundles']['get']['parameters']['query']
>;
export type AdminBookListItem = components['schemas']['BookAdminListItemDto'];
export type AdminBookList = components['schemas']['PagedResultOfBookAdminListItemDto'];

// The exact names of the contract enums. The API reads them case-sensitively.
export const BUNDLE_STATUS_FILTERS = [
  'Active',
  'Inactive',
  'Expired',
] as const satisfies readonly BundleStatusFilter[];
export const BUNDLE_PRICING_TYPES = [
  'FixedPrice',
  'PercentOff',
] as const satisfies readonly BundlePricingType[];

// GET /api/v1/admin/bundles (Bundles.Manage, even to read).
export async function listAdminBundles(query: AdminBundlesQuery): Promise<AdminBundleList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/bundles', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing bundle list');

  return result.data;
}

// GET /api/v1/admin/bundles/{id}: the items with their prices, and the price and the saving the API computed.
export async function getAdminBundle(id: number): Promise<AdminBundleDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/bundles/{id}', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing bundle');

  return result.data;
}

// POST /api/v1/admin/bundles (multipart; `items` is JSON text). 409 bundle_slug_taken.
export async function createAdminBundle(form: FormData): Promise<AdminBundleDetails> {
  const result = await getAdminUploadApiClient().POST('/api/v1/admin/bundles', {
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing created bundle');

  return result.data;
}

// PUT /api/v1/admin/bundles/{id} (multipart, no rowVersion).
export async function updateAdminBundle(id: number, form: FormData): Promise<AdminBundleDetails> {
  const result = await getAdminUploadApiClient().PUT('/api/v1/admin/bundles/{id}', {
    params: { path: { id } },
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.data) throw new Error('Missing updated bundle');

  return result.data;
}

// PATCH /api/v1/admin/bundles/{id}/status: switch on or off.
export async function setAdminBundleStatus(
  id: number,
  isActive: boolean,
): Promise<AdminBundleDetails> {
  const result = await getAdminApiClient().PATCH('/api/v1/admin/bundles/{id}/status', {
    body: { isActive },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing bundle after status change');

  return result.data;
}

// DELETE /api/v1/admin/bundles/{id}: a soft delete (204).
export async function deleteAdminBundle(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/bundles/{id}', { params: { path: { id } } });
}

export const BOOK_OPTIONS_LIMIT = 100;

// GET /api/v1/admin/books: the books of the form's select. One page of the published books (the central page limit is
// 100): there is no options endpoint, so a shop with more books than that needs one (BACKEND REQUEST).
export async function listBookOptions(): Promise<AdminBookList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books', {
    cache: 'no-store',
    params: { query: { page: 1, pageSize: BOOK_OPTIONS_LIMIT, status: 'Published' } },
  });

  if (!result.data) throw new Error('Missing book list');

  return result.data;
}
