import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminCategory = components['schemas']['CategoryAdminDto'];
export type CategoryBody = components['schemas']['CreateCategoryRequest'];

// GET /api/v1/admin/categories: the flat list (every category, any depth). There is no GET by id: the form is filled
// from the row of this list.
export async function listAdminCategories(): Promise<AdminCategory[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/categories', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing category list');

  return result.data;
}

// POST /api/v1/admin/categories
export async function createAdminCategory(body: CategoryBody): Promise<AdminCategory> {
  const result = await getAdminApiClient().POST('/api/v1/admin/categories', { body });

  if (!result.data) throw new Error('Missing created category');

  return result.data;
}

// PUT /api/v1/admin/categories/{id}: 422 categories_parent_cycle when the parent is the category or a descendant.
export async function updateAdminCategory(id: number, body: CategoryBody): Promise<AdminCategory> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/categories/{id}', {
    body,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing updated category');

  return result.data;
}

// DELETE /api/v1/admin/categories/{id}: 409 categories_has_children / categories_has_books.
export async function deleteAdminCategory(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/categories/{id}', { params: { path: { id } } });
}

// PUT /api/v1/admin/categories/reorder: the body lists EVERY category under the same parent, in the new order.
export async function reorderAdminCategories(
  parentId: number | null,
  categoryIds: number[],
): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/categories/reorder', {
    body: { categoryIds, parentId },
  });
}
