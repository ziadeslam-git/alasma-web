import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';

import { HomeRecommended } from './home-recommended';

const mocks = vi.hoisted(() => ({ status: 'authenticated' as string }));

vi.mock('@/modules/cart', () => ({ AddToCartButton: () => null }));
vi.mock('@/modules/wishlist', () => ({ WishlistHeart: () => null }));
vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({ status: mocks.status, user: { id: 7 } }),
  };
});

const book = {
  authors: ['منى سالم'],
  coverImageUrl: null,
  currency: 'EGP',
  id: 1,
  isAvailable: true,
  price: 120,
  slug: 'b-1',
  title: 'كتاب مقترح',
};

describe('HomeRecommended', () => {
  it('draws the books the API recommends for a signed-in customer', async () => {
    server.use(
      http.get('http://localhost/api/v1/me/recommendations', () => HttpResponse.json([book])),
    );
    render(<HomeRecommended />);

    expect(
      await screen.findByRole('heading', { name: messages.home.recommended.heading }),
    ).toBeInTheDocument();
  });

  it('draws nothing for an empty list or a visitor', async () => {
    server.use(http.get('http://localhost/api/v1/me/recommendations', () => HttpResponse.json([])));
    const { container, rerender } = render(<HomeRecommended />);

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(container).toBeEmptyDOMElement();

    mocks.status = 'anonymous';
    rerender(<HomeRecommended />);

    expect(container).toBeEmptyDOMElement();
  });
});
