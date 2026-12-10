import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AdminReview = components['schemas']['AdminReviewDto'];
export type AdminReviewList = components['schemas']['PagedResultOfAdminReviewDto'];
export type ReviewStatus = components['schemas']['ReviewStatus'];
export type AdminReviewsQuery = NonNullable<
  paths['/api/v1/admin/reviews']['get']['parameters']['query']
>;

export type BulkReviewResult = components['schemas']['BulkDecideReviewsResultDto'];
export type BulkReviewAction = components['schemas']['ReviewBulkAction'];

export type AdminReviewCounts = components['schemas']['AdminReviewCountsDto'];

// The exact names of the contract enum (the API reads them case-sensitively).
export const REVIEW_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
] as const satisfies readonly ReviewStatus[];

// GET /api/v1/admin/reviews (Reviews.Moderate): newest first, with the status filter and the page.
export async function listAdminReviews(query: AdminReviewsQuery): Promise<AdminReviewList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/reviews', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing review list');

  return result.data;
}

// GET /api/v1/admin/reviews/counts: the totals per status and the average rating (null until a review is approved).
export async function getAdminReviewCounts(): Promise<AdminReviewCounts> {
  const result = await getAdminApiClient().GET('/api/v1/admin/reviews/counts', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing review counts');

  return result.data;
}

// POST /api/v1/admin/reviews/{id}/approve (204).
export async function approveAdminReview(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/reviews/{id}/approve', {
    params: { path: { id } },
  });
}

// POST /api/v1/admin/reviews/{id}/reject (204). The reason is optional and the page does not ask for one.
export async function rejectAdminReview(id: number): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/reviews/{id}/reject', {
    body: {},
    params: { path: { id } },
  });
}

// DELETE /api/v1/admin/reviews/{id}: permanent (204).
export async function deleteAdminReview(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/reviews/{id}', { params: { path: { id } } });
}

// POST /api/v1/admin/reviews/bulk (Reviews.Moderate): approves or rejects up to 100 pending reviews. A review that is gone
// (review_not_found) or already decided (review_not_pending) comes back in `failed` and the others still change.
export async function bulkDecideReviews(
  ids: readonly number[],
  action: BulkReviewAction,
): Promise<BulkReviewResult> {
  const result = await getAdminApiClient().POST('/api/v1/admin/reviews/bulk', {
    body: { action, ids: [...ids] },
  });

  if (!result.data) throw new Error('Missing bulk review result');

  return result.data;
}
