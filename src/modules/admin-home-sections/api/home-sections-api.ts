import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminHomeSection = components['schemas']['HomeSectionAdminDto'];

// GET /api/v1/admin/home-sections: every section in order, hidden ones too. The content of a section is not here:
// the storefront fills it in, the admin only decides the order and the visibility.
export async function listAdminHomeSections(): Promise<AdminHomeSection[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/home-sections', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing home section list');

  return result.data;
}

// PUT /api/v1/admin/home-sections: EVERY section exactly once, in the wanted order (last write wins, no rowVersion).
// 422 home_sections_invalid when the list is not complete. Returns the saved list.
export async function saveAdminHomeSections(
  sections: readonly { isVisible: boolean; key: string }[],
): Promise<AdminHomeSection[]> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/home-sections', {
    body: { sections: [...sections] },
  });

  if (!result.data) throw new Error('Home sections were not saved');

  return result.data;
}
