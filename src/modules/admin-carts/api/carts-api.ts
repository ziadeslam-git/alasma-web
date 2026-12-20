import { getAdminApiClient } from '@/modules/auth';
import type { components, paths } from '@/shared/lib/api';

export type AbandonedCart = components['schemas']['AbandonedCartDto'];
export type AbandonedCartList = components['schemas']['PagedResultOfAbandonedCartDto'];
export type AbandonedCartsQuery = NonNullable<
  paths['/api/v1/admin/abandoned-carts']['get']['parameters']['query']
>;

// GET /api/v1/admin/abandoned-carts (Carts.View): carts with a line nobody changed for `minIdleHours` (1..168; the
// store's reminder hours without it), newest change first. Read only; the subtotal is the server's current price.
export async function listAbandonedCarts(query: AbandonedCartsQuery): Promise<AbandonedCartList> {
  const result = await getAdminApiClient().GET('/api/v1/admin/abandoned-carts', {
    cache: 'no-store',
    params: { query },
  });

  if (!result.data) throw new Error('Missing abandoned carts');

  return result.data;
}
