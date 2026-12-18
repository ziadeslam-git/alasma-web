import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminStore = components['schemas']['StoreAdminDto'];
export type StoreRequest = components['schemas']['StoreRequest'];

// GET /api/v1/admin/stores: every point of sale, hidden ones too, by sortOrder then id. Not paged.
export async function listAdminStores(): Promise<AdminStore[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/stores', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing store list');

  return result.data;
}

// POST /api/v1/admin/stores: 201, or 400 for a bad body.
export async function createAdminStore(body: StoreRequest): Promise<void> {
  await getAdminApiClient().POST('/api/v1/admin/stores', { body });
}

// PUT /api/v1/admin/stores/{id}: replaces the point (isVisible false hides it). Last write wins, there is no rowVersion.
export async function updateAdminStore(id: number, body: StoreRequest): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/stores/{id}', { body, params: { path: { id } } });
}

// DELETE /api/v1/admin/stores/{id}: a hard delete (204); to just hide a point, update it with isVisible false.
export async function deleteAdminStore(id: number): Promise<void> {
  await getAdminApiClient().DELETE('/api/v1/admin/stores/{id}', { params: { path: { id } } });
}
