import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatNumber } from '@/shared/lib/format';

// The Arabic text of a failed reservation call. A 409 stock_insufficient names the copies that are left.
export function reservationErrorMessage(cause: unknown): string {
  if (
    cause instanceof ApiError &&
    cause.code === 'stock_insufficient' &&
    cause.availableQuantity !== undefined
  ) {
    return messages.admin.reservationsPage.errors.insufficient.replace(
      '{available}',
      formatNumber(cause.availableQuantity),
    );
  }

  return getAdminErrorMessage(mapApiError(cause).messageKey);
}
