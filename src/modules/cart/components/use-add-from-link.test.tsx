import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';

import { useAddFromLink } from './use-add-from-link';

const mocks = vi.hoisted(() => ({ addBook: vi.fn(), replace: vi.fn() }));
const router = { replace: mocks.replace };

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams('add=7&qty=2'),
}));
vi.mock('../api/cart-api', () => ({ addBook: mocks.addBook }));

describe('useAddFromLink', () => {
  beforeEach(() => vi.clearAllMocks());

  it('adds the book of the email link once and cleans the address', async () => {
    mocks.addBook.mockResolvedValue(undefined);

    const { result } = renderHook(() => useAddFromLink());

    await waitFor(() => expect(result.current.isAdding).toBe(false));
    expect(mocks.addBook).toHaveBeenCalledExactlyOnceWith(7, 2);
    expect(mocks.replace).toHaveBeenCalledWith('/cart');
    expect(result.current.failure).toBeNull();
  });

  it('says why the book was not added', async () => {
    mocks.addBook.mockRejectedValue(
      new ApiError({ code: 'cart_product_not_found', kind: 'problem', status: 404 }),
    );

    const { result } = renderHook(() => useAddFromLink());

    await waitFor(() =>
      expect(result.current.failure).toBe(messages.apiErrors.codes.cart_product_not_found),
    );
  });
});
