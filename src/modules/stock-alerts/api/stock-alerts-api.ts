import { getApiClient } from '@/modules/auth';

// The signed-in customer's open «tell me when it is back» requests. Public book cards are cached and anonymous, so the
// buttons are painted from this list, never from the book details.
export async function getStockAlertIds(): Promise<readonly number[]> {
  const result = await getApiClient().GET('/api/v1/stock-alerts/ids', { cache: 'no-store' });
  if (!result.data) throw new Error('Missing stock alert ids response');
  return result.data.bookIds;
}

// 201. Errors: 409 stock_alert_exists (already open), 422 stock_alert_book_in_stock, 404 stock_alert_book_not_found.
export async function requestStockAlert(bookId: number): Promise<void> {
  await getApiClient().POST('/api/v1/books/{bookId}/stock-alert', { params: { path: { bookId } } });
}

// 204. 404 stock_alert_book_not_found when the customer has no open request for the book.
export async function cancelStockAlert(bookId: number): Promise<void> {
  await getApiClient().DELETE('/api/v1/books/{bookId}/stock-alert', {
    params: { path: { bookId } },
  });
}
