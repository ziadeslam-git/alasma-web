import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';

import { AdminNotifications } from './admin-notifications';

const copy = messages.admin.notifications;
const BASE = 'http://localhost/api/v1/admin/notifications';
const mocks = vi.hoisted(() => ({ permissions: ['Orders.View'] as string[] }));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

describe('AdminNotifications', () => {
  it('shows the unread badge, lists the newest orders on open and marks them read', async () => {
    let isMarked = false;

    server.use(
      http.get(`${BASE}/unread-count`, () => HttpResponse.json({ unreadCount: 3 })),
      http.get(BASE, () =>
        HttpResponse.json({
          items: [
            {
              createdAt: '2026-12-20T09:00:00Z',
              isUnread: true,
              orderId: '11111111-1111-1111-1111-111111111111',
              orderNumber: 'AS-1',
              recipientName: 'سارة',
              status: 'Pending',
              total: 250,
              type: 'order',
            },
          ],
          unreadCount: 3,
        }),
      ),
      http.post(`${BASE}/read`, () => {
        isMarked = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    render(<AdminNotifications buttonClassName={undefined} />);

    const button = await screen.findByRole('button', { name: `${copy.button} (3)` });

    await userEvent.click(button);

    const link = await screen.findByRole('link', { name: /AS-1/ });

    expect(link).toHaveAttribute(
      'href',
      '/admin/orders?order=11111111-1111-1111-1111-111111111111',
    );
    await waitFor(() => expect(isMarked).toBe(true));
    await waitFor(() => expect(screen.getByRole('button', { name: copy.button })).toBeVisible());
  });

  it('draws nothing without Orders.View', () => {
    mocks.permissions = [];
    render(<AdminNotifications buttonClassName={undefined} />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});
