import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminHomeSectionsPage } from './admin-home-sections-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/home-sections',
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

const copy = messages.admin.homeSectionsPage;
const BASE = 'http://localhost/api/v1';
const LIST = [
  { isVisible: true, key: 'banners', sortOrder: 1 },
  { isVisible: true, key: 'best_sellers', sortOrder: 2 },
  { isVisible: false, key: 'team_picks', sortOrder: 3 },
];

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminHomeSectionsPage subNav={null} />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Content.Manage'];
  server.use(http.get(`${BASE}/admin/home-sections`, () => HttpResponse.json(LIST)));
});

describe('AdminHomeSectionsPage', () => {
  it('lists every section with its status, hidden ones too, and has no axe violations', async () => {
    const { container } = renderPage();

    expect(await screen.findByText(copy.sections.best_sellers.title)).toBeInTheDocument();
    expect(screen.getAllByText(copy.visible)).toHaveLength(2);
    expect(screen.getAllByText(copy.hidden)).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('sends the whole list in the new order when a section moves down', async () => {
    let body: unknown;

    server.use(
      http.put(`${BASE}/admin/home-sections`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json(LIST);
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', {
        name: `${copy.moveDown}: ${copy.sections.banners.title}`,
      }),
    );

    await waitFor(() =>
      expect(body).toEqual({
        sections: [
          { isVisible: true, key: 'best_sellers' },
          { isVisible: true, key: 'banners' },
          { isVisible: false, key: 'team_picks' },
        ],
      }),
    );
  });

  it('shows a hidden section when its eye button is pressed', async () => {
    let body: { sections: { isVisible: boolean; key: string }[] } | undefined;

    server.use(
      http.put(`${BASE}/admin/home-sections`, async ({ request }) => {
        body = (await request.json()) as typeof body;

        return HttpResponse.json(LIST);
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', {
        name: `${copy.show}: ${copy.sections.team_picks.title}`,
      }),
    );

    await waitFor(() =>
      expect(body?.sections.find((section) => section.key === 'team_picks')?.isVisible).toBe(true),
    );
  });

  it('shows the API error and keeps the list when the save fails', async () => {
    server.use(
      http.put(`${BASE}/admin/home-sections`, () =>
        HttpResponse.json(
          { code: 'home_sections_invalid', status: 422, title: 'x', type: 'about:blank' },
          { headers: { 'Content-Type': 'application/problem+json' }, status: 422 },
        ),
      ),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', {
        name: `${copy.moveDown}: ${copy.sections.banners.title}`,
      }),
    );

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(copy.sections.banners.title)).toBeInTheDocument();
  });

  it('shows the 403 screen without Content.Manage and never asks for the list', async () => {
    mocks.permissions = [];
    let hasAsked = false;

    server.use(
      http.get(`${BASE}/admin/home-sections`, () => {
        hasAsked = true;

        return HttpResponse.json(LIST);
      }),
    );
    renderPage();

    await waitFor(() => expect(screen.queryByText(copy.title)).toBeNull());
    expect(hasAsked).toBe(false);
  });
});
