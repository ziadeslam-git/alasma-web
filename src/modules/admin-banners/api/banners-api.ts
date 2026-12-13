import { getAdminApiClient, getAdminUploadApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';
import { asBlob, multipartOptions } from '@/shared/lib/api/admin';

export type AdminBanner = components['schemas']['BannerAdminDto'];
export type BannerState = components['schemas']['BannerState'];

// The frame is the home banners screen and the contract names `home` as the placement, so every call uses it.
export const BANNER_PLACEMENT = 'home';

// GET /api/v1/admin/banners?placement=home: every non-deleted banner of the placement, in display order, with the
// state the server computed (Active, Scheduled, Expired, Hidden). There is no paging.
export async function listAdminBanners(): Promise<AdminBanner[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/banners', {
    cache: 'no-store',
    params: { query: { placement: BANNER_PLACEMENT } },
  });

  if (!result.data) throw new Error('Missing banner list');

  return result.data;
}

// POST /api/v1/admin/banners (multipart, the image is required). 400 banner_image_required / banner_link_invalid,
// 422 banner_dates_invalid.
export async function createAdminBanner(form: FormData): Promise<void> {
  const result = await getAdminUploadApiClient().POST('/api/v1/admin/banners', {
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.response.ok) throw new Error('Banner was not created');
}

// PUT /api/v1/admin/banners/{id} (multipart, the image is optional).
export async function updateAdminBanner(id: number, form: FormData): Promise<void> {
  const result = await getAdminUploadApiClient().PUT('/api/v1/admin/banners/{id}', {
    params: { path: { id } },
    ...multipartOptions({ image: asBlob(null) }, form),
  });

  if (!result.response.ok) throw new Error('Banner was not updated');
}

// DELETE /api/v1/admin/banners/{id}: a soft delete (204). 404 banner_not_found.
export async function deleteAdminBanner(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/banners/{id}', { params: { path: { id } } });
}

// PUT /api/v1/admin/banners/reorder: EVERY banner of the placement exactly once, in the wanted order (204).
// 422 banner_reorder_invalid when the list is not complete.
export async function reorderAdminBanners(bannerIds: number[]): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/banners/reorder', {
    body: { bannerIds, placement: BANNER_PLACEMENT },
  });
}
