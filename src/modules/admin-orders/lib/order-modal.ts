// The order sheet is URL state: ?order=ID next to the list's own filters, so a reload or a shared link reopens it.
export const ORDER_PARAM = 'order';

export function orderModalHref(search: string, orderId: string): string {
  const params = new URLSearchParams(search);
  params.set(ORDER_PARAM, orderId);

  return `/admin/orders?${params.toString()}`;
}

export function closedOrderHref(search: string): string {
  const params = new URLSearchParams(search);
  params.delete(ORDER_PARAM);
  const rest = params.toString();

  return rest ? `/admin/orders?${rest}` : '/admin/orders';
}
