import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';

import { AdminCartsPage } from './admin-carts-page';

const copy = messages.admin.abandonedCarts;
const searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/carts',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => searchParams,
}));
vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: ['Carts.View'], roles: ['Admin'] },
    }),
  };
});

describe('AdminCartsPage', () => {
  it('lists the carts with the server subtotal and the reminder state', async () => {
    server.use(
      http.get('http://localhost/api/v1/admin/abandoned-carts', () =>
        HttpResponse.json({
          hasNextPage: false,
          items: [
            {
              email: 'sara@example.test',
              fullName: 'سارة',
              itemsCount: 2,
              lastChangedAt: '2026-12-18T10:00:00Z',
              reminderSentAt: null,
              subtotal: 340,
              userId: 5,
            },
          ],
          page: 1,
          pageSize: 20,
          totalCount: 1,
        }),
      ),
    );
    render(<AdminCartsPage subNav={null} />);

    expect(await screen.findByText('sara@example.test')).toBeInTheDocument();
    expect(screen.getAllByText(copy.reminderNone).length).toBeGreaterThan(0);
    expect(screen.getByText(copy.total.replace('{count}', '1'))).toBeInTheDocument();
  });
});
