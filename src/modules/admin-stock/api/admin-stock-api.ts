import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type StockMovement = components['schemas']['StockMovementDto'];
export type StockMovementPage = components['schemas']['PagedResultOfStockMovementDto'];
// The three types the endpoint accepts (the schema types the field as a plain string).
export type StockAdjustmentType = 'Adjustment' | 'Purchase' | 'Return';

export const MOVEMENTS_PAGE_SIZE = 10;

// POST /api/v1/admin/books/{id}/stock-adjustments. The answer is the movement THIS call wrote (with `stockAfter`);
// there is no rowVersion on this call. 409 stock_insufficient / stock_limit_exceeded reach the caller as ApiError.
export async function adjustAdminBookStock(
  id: number,
  body: { quantityDelta: number; reason: string; type: StockAdjustmentType },
): Promise<StockMovement> {
  const result = await getAdminApiClient().POST('/api/v1/admin/books/{id}/stock-adjustments', {
    body,
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing stock movement');

  return result.data;
}

// GET /api/v1/admin/books/{id}/stock-movements, newest first.
export async function listAdminStockMovements(
  id: number,
  page: number,
  pageSize: number = MOVEMENTS_PAGE_SIZE,
): Promise<StockMovementPage> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books/{id}/stock-movements', {
    cache: 'no-store',
    params: { path: { id }, query: { page, pageSize } },
  });

  if (!result.data) throw new Error('Missing stock movements');

  return result.data;
}
