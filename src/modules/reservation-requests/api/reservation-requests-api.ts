import { getApiClient } from '@/modules/auth';

export type ReservationRequestForm = {
  email: string;
  name: string;
  phone: string;
  quantity: number;
};

// POST /books/{bookId}/reservation-requests: anonymous (a token only links the request to the account). Any 2xx is success.
// Errors: 400 bad body, 404 reservation_request_book_not_found, 409 reservation_request_exists (same email and book,
// still open), 422 reservation_request_book_in_stock, 429. Flag Catalog.BookRequests closed = 404.
export async function createReservationRequest(
  bookId: number,
  form: ReservationRequestForm,
): Promise<void> {
  await getApiClient().POST('/api/v1/books/{bookId}/reservation-requests', {
    body: { ...form, phone: form.phone || null },
    params: { path: { bookId } },
  });
}
