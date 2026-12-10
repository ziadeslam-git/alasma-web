import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';
import { toRowVersion } from '@/shared/lib/api/admin';

export type AdminCoupon = components['schemas']['CouponAdminListItemDto'];
export type AdminCouponDetails = components['schemas']['CouponAdminDetailsDto'];
export type AdminCouponList = components['schemas']['PagedResultOfCouponAdminListItemDto'];
export type AdminCouponUsage = components['schemas']['CouponUsageDto'];
export type AdminCouponUsageList = components['schemas']['PagedResultOfCouponUsageDto'];
export type CouponBody = components['schemas']['CreateCouponRequest'];
export type CouponDiscountType = components['schemas']['CouponDiscountType'];
export type CouponStatusFilter = components['schemas']['CouponStatusFilter'];
export type CouponScope = components['schemas']['CouponScope'];
export type AdminCouponsQuery = NonNullable<
  paths['/api/v1/admin/coupons']['get']['parameters']['query']
>;

// The exact names of the contract enum. The API reads them case-sensitively: `?status=active` is never sent.
export const COUPON_STATUS_FILTERS = [
  'Active',
  'Inactive',
  'Expired',
] as const satisfies readonly CouponStatusFilter[];
export const COUPON_DISCOUNT_TYPES = [
  'Percent',
  'Fixed',
] as const satisfies readonly CouponDiscountType[];
export const COUPON_SCOPES = ['Store', 'Library'] as const satisfies readonly CouponScope[];
export const USAGES_PAGE_SIZE = 10;

// GET /api/v1/admin/coupons (Coupons.Manage, even to read).
export async function listAdminCoupons(query: AdminCouponsQuery): Promise<AdminCouponList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/coupons', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing coupon list');

  return result.data;
}

// GET /api/v1/admin/coupons/{id}: the stats and the rowVersion for the next PUT.
export async function getAdminCoupon(id: number): Promise<AdminCouponDetails> {
  const result = await getAdminApiClient().GET('/api/v1/admin/coupons/{id}', {
    cache: 'no-store',
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing coupon');

  return result.data;
}

// POST /api/v1/admin/coupons: 409 for a code that already exists.
export async function createAdminCoupon(body: CouponBody): Promise<AdminCouponDetails> {
  const result = await getAdminApiClient().POST('/api/v1/admin/coupons', { body });

  if (!result.data) throw new Error('Missing created coupon');

  return result.data;
}

// PUT /api/v1/admin/coupons/{id}: a full replace, every optional field is sent. The rowVersion is the details one.
export async function updateAdminCoupon(
  id: number,
  rowVersion: string,
  body: CouponBody,
): Promise<AdminCouponDetails> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/coupons/{id}', {
    body: { ...body, rowVersion: toRowVersion(rowVersion) },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing updated coupon');

  return result.data;
}

// PATCH /api/v1/admin/coupons/{id}/status: switch on or off.
export async function setAdminCouponStatus(
  id: number,
  isActive: boolean,
): Promise<AdminCouponDetails> {
  const result = await getAdminApiClient().PATCH('/api/v1/admin/coupons/{id}/status', {
    body: { isActive },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing coupon after status change');

  return result.data;
}

// DELETE /api/v1/admin/coupons/{id}: a soft delete (204); the usages keep their history.
export async function deleteAdminCoupon(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/coupons/{id}', { params: { path: { id } } });
}

// GET /api/v1/admin/coupons/{id}/usages: newest first.
export async function listAdminCouponUsages(
  id: number,
  page: number,
  pageSize: number,
): Promise<AdminCouponUsageList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/coupons/{id}/usages', {
    cache: 'no-store',
    params: { path: { id }, query: { page, pageSize } },
  });

  if (!result.data) throw new Error('Missing coupon usages');

  return result.data;
}

export type CouponCategoryOption = { id: number; name: string };

type CategoryNode = components['schemas']['CategoryNodeDto'];

// A child shows its parent in front ("روايات / تاريخية"), so two sections with the same name stay apart in a box.
function flattenCategories(nodes: readonly CategoryNode[], parent = ''): CouponCategoryOption[] {
  return nodes.flatMap((node) => {
    const name = parent === '' ? node.name : `${parent} / ${node.name}`;

    return [{ id: node.id, name }, ...flattenCategories(node.children, name)];
  });
}

// GET /api/v1/categories: the tree of sections, as the flat list the coupon's section box picks from.
export async function listCouponCategories(): Promise<CouponCategoryOption[]> {
  const result = await getAdminApiClient().GET('/api/v1/categories', { cache: 'no-store' });

  return flattenCategories(result.data ?? []);
}
