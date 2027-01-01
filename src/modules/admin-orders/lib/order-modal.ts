// The order sheet is URL state: ?order=ID next to the list's own filters, so a reload or a shared link reopens it.
export const ORDER_PARAM = 'order';

// ?do= says why the sheet was opened from a row: go straight to the cancel question, or to the order's next status.
export const INTENT_PARAM = 'do';
export type OrderIntent = 'cancel' | 'status';

export function toOrderIntent(value: string | null): OrderIntent | null {
  return value === 'cancel' || value === 'status' ? value : null;
}

export function orderModalHref(search: string, orderId: string, intent?: OrderIntent): string {
  const params = new URLSearchParams(search);
  params.set(ORDER_PARAM, orderId);

  if (intent) params.set(INTENT_PARAM, intent);
  else params.delete(INTENT_PARAM);

  return `/admin/orders?${params.toString()}`;
}

export function closedOrderHref(search: string): string {
  const params = new URLSearchParams(search);
  params.delete(ORDER_PARAM);
  params.delete(INTENT_PARAM);
  const rest = params.toString();

  return rest ? `/admin/orders?${rest}` : '/admin/orders';
}
