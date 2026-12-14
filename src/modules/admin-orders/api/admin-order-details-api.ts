import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';
import { toRowVersion } from '@/shared/lib/api/admin';

export type AdminOrderDetails = components['schemas']['AdminOrderDetailsDto'];
export type AdminOrderItem = components['schemas']['OrderItemDto'];
export type AdminOrderPayment = components['schemas']['AdminOrderPaymentDto'];
export type ShipmentInput = {
  carrierName: string;
  /** "yyyy-MM-dd"; null when none is chosen. */
  expectedDeliveryDate: string | null;
  trackingNumber: string;
};

// The three transitions that only need the row version of the order.
export type VersionedTransition = 'confirm' | 'deliver' | 'prepare';

const ORDER_PATH = '/api/v1/admin/orders/{id}';

function requireData(data: AdminOrderDetails | undefined): AdminOrderDetails {
  if (!data) throw new Error('Missing admin order');

  return data;
}

// GET /api/v1/admin/orders/{id}: the whole order for the back office (404 order_not_found).
export async function getAdminOrder(id: string): Promise<AdminOrderDetails> {
  const result = await getAdminApiClient().GET(ORDER_PATH, {
    cache: 'no-store',
    params: { path: { id } },
  });

  return requireData(result.data);
}

// POST confirm / prepare / deliver. The body is only the rowVersion the screen last read.
export async function transitionAdminOrder(
  id: string,
  action: VersionedTransition,
  rowVersion: string,
): Promise<AdminOrderDetails> {
  const body = { rowVersion: toRowVersion(rowVersion) };
  const params = { path: { id } };
  const client = getAdminApiClient();

  if (action === 'confirm') {
    return requireData(
      (await client.POST('/api/v1/admin/orders/{id}/confirm', { body, params })).data,
    );
  }

  if (action === 'prepare') {
    return requireData(
      (await client.POST('/api/v1/admin/orders/{id}/prepare', { body, params })).data,
    );
  }

  return requireData(
    (await client.POST('/api/v1/admin/orders/{id}/deliver', { body, params })).data,
  );
}

// POST ship: Preparing -> Shipped together with the shipment, in one transaction.
export async function shipAdminOrder(
  id: string,
  rowVersion: string,
  shipment: ShipmentInput,
): Promise<AdminOrderDetails> {
  const result = await getAdminApiClient().POST('/api/v1/admin/orders/{id}/ship', {
    body: {
      carrierName: shipment.carrierName,
      expectedDeliveryDate: shipment.expectedDeliveryDate,
      notes: null,
      rowVersion: toRowVersion(rowVersion),
      trackingNumber: shipment.trackingNumber,
    },
    params: { path: { id } },
  });

  return requireData(result.data);
}

// PUT shipment: carrier and tracking number while the order is Shipped (422 order_shipment_not_editable otherwise).
export async function updateAdminOrderShipment(
  id: string,
  shipment: ShipmentInput,
): Promise<AdminOrderDetails> {
  const result = await getAdminApiClient().PUT('/api/v1/admin/orders/{id}/shipment', {
    body: {
      carrierName: shipment.carrierName,
      expectedDeliveryDate: shipment.expectedDeliveryDate,
      notes: null,
      trackingNumber: shipment.trackingNumber,
    },
    params: { path: { id } },
  });

  return requireData(result.data);
}

// POST cancel: needs a reason (at most 500). The API gives the stock and the coupon use back in the same transaction.
export async function cancelAdminOrder(id: string, reason: string): Promise<AdminOrderDetails> {
  const result = await getAdminApiClient().POST('/api/v1/admin/orders/{id}/cancel', {
    body: { reason },
    params: { path: { id } },
  });

  return requireData(result.data);
}

export type AdminOrderAlertType = components['schemas']['OrderAlertType'];
export type AdminOrderAlert = components['schemas']['OrderAlertDto'];
export type RaiseAlertInput = { message: string; type: AdminOrderAlertType };

// PATCH notes: replaces the whole internal note (at most 1000). No rowVersion is sent; the API answers with the order.
export async function updateAdminOrderNote(id: string, note: string): Promise<AdminOrderDetails> {
  const result = await getAdminApiClient().PATCH('/api/v1/admin/orders/{id}/notes', {
    body: { note },
    params: { path: { id } },
  });

  return requireData(result.data);
}

// POST alerts: an alert for the owners (type + message at most 1000). 201 with the alert; the owners get an email.
export async function raiseAdminOrderAlert(
  id: string,
  alert: RaiseAlertInput,
): Promise<AdminOrderAlert> {
  const result = await getAdminApiClient().POST('/api/v1/admin/orders/{id}/alerts', {
    body: { message: alert.message, type: alert.type },
    params: { path: { id } },
  });

  if (!result.data) throw new Error('Missing order alert');

  return result.data;
}
