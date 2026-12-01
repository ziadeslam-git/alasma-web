import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type StoreSettingGroup = components['schemas']['StoreSettingGroupDto'];
export type StoreSettingItem = components['schemas']['StoreSettingItemDto'];
export type SettingChange = components['schemas']['SettingChangeItem'];
export type PaymentMethodInfo = components['schemas']['PaymentMethodDto'];

// GET /api/v1/admin/settings (Settings.Manage): the groups with every key, each with its own rowVersion.
export async function listAdminSettings(): Promise<StoreSettingGroup[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/settings', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing settings');

  return result.data;
}

// PUT /api/v1/admin/settings: at most one change per key and at most as many items as there are keys (8). The call is
// all or nothing. A 409 means a stale rowVersion on some key (the answer does not say which). The answer is the full
// list as the server holds it now, with a new rowVersion for every saved key.
export async function updateAdminSettings(changes: SettingChange[]): Promise<StoreSettingGroup[]> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/settings', {
    body: { settings: changes },
  });

  if (!result.data) throw new Error('Missing saved settings');

  return result.data;
}

// GET /api/v1/payment-methods: the methods a customer could use right now (the preview of what is saved).
export async function listPaymentMethods(): Promise<PaymentMethodInfo[]> {
  const result = await getAdminApiClient().GET('/api/v1/payment-methods', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing payment methods');

  return result.data;
}
