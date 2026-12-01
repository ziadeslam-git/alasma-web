import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type AdminShippingZone = components['schemas']['ShippingZoneAdminDto'];
export type BulkZoneItem = components['schemas']['BulkShippingZoneItem'];

// GET /api/v1/admin/shipping/zones (Shipping.Manage): every governorate, the inactive ones included.
export async function listAdminShippingZones(): Promise<AdminShippingZone[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/shipping/zones', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing shipping zones');

  return result.data;
}

// PUT /api/v1/admin/shipping/zones/bulk: 1 to 100 zones, all or nothing. A zone has no rowVersion, so the last save
// wins. The answer is the saved zones as the server holds them.
export async function bulkUpdateAdminShippingZones(
  zones: BulkZoneItem[],
): Promise<AdminShippingZone[]> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/shipping/zones/bulk', {
    body: { zones },
  });

  if (!result.data) throw new Error('Missing saved shipping zones');

  return result.data;
}
