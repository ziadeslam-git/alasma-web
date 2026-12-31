import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminStoresPage } from './admin-stores-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/stores',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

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

const copy = messages.admin.storesPage;
const BASE = 'http://localhost/api/v1';
const STORE = {
  address: 'ش التحرير',
  city: 'القاهرة',
  createdAt: '2026-09-01T10:00:00Z',
  directionsUrl: null,
  id: 7,
  isVisible: true,
  latitude: 30.04,
  longitude: 31.23,
  name: 'مكتبة التحرير',
  openingHours: null,
  phone: null,
  sortOrder: 0,
  updatedAt: null,
};

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminStoresPage subNav={null} />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Content.Manage'];
  server.use(http.get(`${BASE}/admin/stores`, () => HttpResponse.json([STORE])));
});

describe('AdminStoresPage', () => {
  it('lists the points of sale and has no axe violations', async () => {
    const { container } = renderPage();

    expect(await screen.findByText('مكتبة التحرير')).toBeInTheDocument();
    expect(screen.getByText(copy.visible)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('creates a point with the contract body', async () => {
    let body: unknown;

    server.use(
      http.post(`${BASE}/admin/stores`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText('مكتبة التحرير');
    await userEvent.type(screen.getByLabelText(new RegExp(`^${copy.fields.name}`)), 'مكتبة جديدة');
    await userEvent.type(screen.getByLabelText(new RegExp(`^${copy.fields.city}`)), 'الجيزة');
    await userEvent.type(screen.getByLabelText(new RegExp(`^${copy.fields.address}`)), 'ش الهرم');
    await userEvent.type(screen.getByLabelText(copy.fields.latitude), '30');
    await userEvent.type(screen.getByLabelText(copy.fields.longitude), '31');
    await userEvent.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() =>
      expect(body).toEqual({
        address: 'ش الهرم',
        city: 'الجيزة',
        directionsUrl: null,
        isVisible: true,
        latitude: 30,
        longitude: 31,
        name: 'مكتبة جديدة',
        openingHours: null,
        phone: null,
        sortOrder: 0,
      }),
    );
  });

  it('refuses to save without the required fields and sends nothing', async () => {
    let hasPosted = false;

    server.use(
      http.post(`${BASE}/admin/stores`, () => {
        hasPosted = true;

        return new HttpResponse(null, { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText('مكتبة التحرير');
    await userEvent.click(screen.getByRole('button', { name: copy.submit }));

    expect(await screen.findByText(copy.errors.name)).toBeInTheDocument();
    expect(hasPosted).toBe(false);
  });

  it('deletes after the confirmation', async () => {
    let deleted = '';

    server.use(
      http.delete(`${BASE}/admin/stores/7`, ({ request }) => {
        deleted = new URL(request.url).pathname;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: `${copy.delete}: مكتبة التحرير` }),
    );
    await userEvent.click(await screen.findByRole('button', { name: copy.deleteConfirm }));

    await waitFor(() => expect(deleted).toBe('/api/v1/admin/stores/7'));
  });

  it('shows the 403 screen without Content.Manage', async () => {
    mocks.permissions = [];
    renderPage();

    await waitFor(() => expect(screen.queryByText(copy.title)).toBeNull());
  });
});
