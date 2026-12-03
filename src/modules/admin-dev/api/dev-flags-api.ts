import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type DevFlag = components['schemas']['FeatureFlagAdminDto'];

// GET /api/v1/dev/feature-flags: every flag with its module, Arabic name, description, state and the owner key
// (visibleToOwner). Developer role only; anyone else gets 403.
export async function listDevFlags(): Promise<DevFlag[]> {
  const result = await getAdminApiClient().GET('/api/v1/dev/feature-flags', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing feature flag list');

  return result.data;
}

// PUT /api/v1/dev/feature-flags/{key} with { enabled }. Answers the saved flag. 404 when the key is unknown.
export async function setDevFlag(key: string, enabled: boolean): Promise<DevFlag> {
  const result = await getAdminApiClient().PUT('/api/v1/dev/feature-flags/{key}', {
    body: { enabled },
    params: { path: { key } },
  });

  if (!result.data) throw new Error('Missing saved feature flag');

  return result.data;
}
