import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminDevPage } from './dev-page';

const mocks = vi.hoisted(() => ({ roles: [] as string[], setUser: vi.fn() }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/dev',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      setUser: mocks.setUser,
      status: 'authenticated',
      user: {
        features: [
          { isEnabled: true, key: 'Orders.Alerts' },
          { isEnabled: true, key: 'Catalog.Compare' },
        ],
        permissions: [],
        roles: mocks.roles,
      },
    }),
  };
});

const copy = messages.admin.devPage;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };

const FLAGS = [
  {
    description: 'صفحة مقارنة الكتب للعميل',
    displayNameAr: 'مقارنة الكتب',
    isEnabled: true,
    key: 'Catalog.Compare',
    module: 'Catalog',
    updatedAt: '2026-12-01T10:00:00Z',
    visibleToOwner: true,
  },
  {
    description: 'مراجعة الدفع من الأدمن',
    displayNameAr: 'تنبيهات الطلبات',
    isEnabled: true,
    key: 'Orders.Alerts',
    module: 'Orders',
    updatedAt: '2026-12-01T10:00:00Z',
    visibleToOwner: true,
  },
  {
    description: 'الدفع بفيزا',
    displayNameAr: 'الدفع بالبطاقة',
    isEnabled: false,
    key: 'Payments.Card',
    module: 'Payments',
    updatedAt: '2026-12-01T10:00:00Z',
    visibleToOwner: false,
  },
];

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminDevPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.roles = ['Developer'];
  mocks.setUser.mockReset();
  server.use(http.get(`${BASE}/dev/feature-flags`, () => HttpResponse.json(FLAGS)));
});

describe('AdminDevPage', () => {
  it('enables a whole module with one bulk call', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    server.use(
      http.put(`${BASE}/dev/feature-flags/bulk`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json([{ ...FLAGS[0], isEnabled: true }]);
      }),
    );
    renderPage();
    await screen.findByText('Catalog');

    await user.click(screen.getAllByRole('button', { name: copy.enableAll })[0] as HTMLElement);

    await waitFor(() => expect(body).toEqual({ enabled: true, module: 'Catalog' }));
    expect(
      await screen.findByText(copy.moduleEnabled.replace('{module}', 'Catalog')),
    ).toBeInTheDocument();
  });

  it('shows the Arabic message when the module is unknown (404 feature_module_not_found)', async () => {
    const user = userEvent.setup();

    server.use(
      http.put(`${BASE}/dev/feature-flags/bulk`, () =>
        HttpResponse.json(
          { code: 'feature_module_not_found', status: 404, title: 'x', type: 'about:blank' },
          { headers: PROBLEM, status: 404 },
        ),
      ),
    );
    renderPage();
    await screen.findByText('Catalog');

    await user.click(screen.getAllByRole('button', { name: copy.disableAll })[0] as HTMLElement);

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.feature_module_not_found),
    ).toBeInTheDocument();
  });

  it('groups the flags by module with the first group open and shows the name, key, description and owner key', async () => {
    renderPage();

    const catalog = (await screen.findByText('Catalog')).closest('details');
    const orders = screen.getByText('Orders').closest('details');

    expect(catalog).toHaveAttribute('open');
    expect(orders).not.toHaveAttribute('open');
    expect(screen.getByText('مقارنة الكتب')).toBeInTheDocument();
    expect(screen.getByText('Catalog.Compare')).toBeInTheDocument();
    expect(screen.getByText('صفحة مقارنة الكتب للعميل')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'تفعيل مقارنة الكتب' })).toBeChecked();
  });

  it('opens every group, then closes them all', async () => {
    const user = userEvent.setup();

    renderPage();
    await screen.findByText('Catalog');
    await user.click(screen.getByRole('button', { name: copy.openAll }));

    for (const name of ['Catalog', 'Orders', 'Payments']) {
      expect(screen.getByText(name).closest('details')).toHaveAttribute('open');
    }

    await user.click(screen.getByRole('button', { name: copy.closeAll }));

    for (const name of ['Catalog', 'Orders', 'Payments']) {
      expect(screen.getByText(name).closest('details')).not.toHaveAttribute('open');
    }
  });

  it('filters by the Arabic name, the key or the description and says when nothing matches', async () => {
    const user = userEvent.setup();

    renderPage();
    await screen.findByText('Catalog');

    const search = screen.getByRole('searchbox');

    await user.type(search, 'فيزا');
    expect(screen.getByText('الدفع بالبطاقة')).toBeInTheDocument();
    expect(screen.queryByText('مقارنة الكتب')).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'xyz');
    expect(screen.getByText(copy.noMatch)).toBeInTheDocument();
  });

  it('asks first, then sends PUT with the new state, keeps the menu in step and reloads the list', async () => {
    const user = userEvent.setup();
    let body: unknown = null;
    let path = '';
    let reads = 0;

    server.use(
      http.get(`${BASE}/dev/feature-flags`, () => {
        reads += 1;
        return HttpResponse.json(
          FLAGS.map((flag) =>
            flag.key === 'Catalog.Compare' && reads > 1 ? { ...flag, isEnabled: false } : flag,
          ),
        );
      }),
      http.put(`${BASE}/dev/feature-flags/:key`, async ({ params, request }) => {
        path = String(params.key);
        body = await request.json();
        return HttpResponse.json({ ...FLAGS[0], isEnabled: false });
      }),
    );
    renderPage();

    await user.click(await screen.findByRole('switch', { name: 'تفعيل مقارنة الكتب' }));

    const dialog = await screen.findByRole('alertdialog');

    expect(path).toBe('');
    await user.click(within(dialog).getByRole('button', { name: copy.dialog.disable }));

    await waitFor(() => expect(body).toEqual({ enabled: false }));
    expect(path).toBe('Catalog.Compare');
    expect(
      await screen.findByText(copy.disabled.replace('{name}', 'مقارنة الكتب')),
    ).toBeInTheDocument();
    expect(mocks.setUser).toHaveBeenCalledTimes(1);
    expect(mocks.setUser.mock.calls[0]?.[0].features).toEqual([
      { isEnabled: true, key: 'Orders.Alerts' },
      { isEnabled: false, key: 'Catalog.Compare' },
    ]);
    await waitFor(() =>
      expect(screen.getByRole('switch', { name: 'تفعيل مقارنة الكتب' })).not.toBeChecked(),
    );
  });

  it('sends nothing when the confirmation is cancelled', async () => {
    const user = userEvent.setup();
    let hasPut = false;

    server.use(
      http.put(`${BASE}/dev/feature-flags/:key`, () => {
        hasPut = true;
        return HttpResponse.json(FLAGS[0]);
      }),
    );
    renderPage();

    await user.click(await screen.findByRole('switch', { name: 'تفعيل مقارنة الكتب' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'إلغاء' }),
    );

    expect(hasPut).toBe(false);
    expect(screen.getByRole('switch', { name: 'تفعيل مقارنة الكتب' })).toBeChecked();
  });

  it('shows a message on a 404 and keeps the switch where the server has it', async () => {
    const user = userEvent.setup();

    server.use(
      http.put(`${BASE}/dev/feature-flags/:key`, () =>
        HttpResponse.json(
          { code: 'flags_not_found', status: 404, title: 'x' },
          { headers: PROBLEM, status: 404 },
        ),
      ),
    );
    renderPage();

    await user.click(await screen.findByRole('switch', { name: 'تفعيل مقارنة الكتب' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialog.disable,
      }),
    );

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.flags_not_found),
    ).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'تفعيل مقارنة الكتب' })).toBeChecked();
  });

  it('shows the 403 screen to an owner without the Developer role and requests nothing', async () => {
    mocks.roles = ['SuperAdmin'];

    let hasRead = false;

    server.use(
      http.get(`${BASE}/dev/feature-flags`, () => {
        hasRead = true;
        return HttpResponse.json(FLAGS);
      }),
    );
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(hasRead).toBe(false);
    expect(screen.queryByText(copy.title)).not.toBeInTheDocument();
  });

  it('shows the 403 screen when the API refuses the Developer', async () => {
    server.use(
      http.get(`${BASE}/dev/feature-flags`, () =>
        HttpResponse.json(
          { code: 'forbidden', status: 403, title: 'Forbidden' },
          { headers: PROBLEM, status: 403 },
        ),
      ),
    );
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('offers a retry when the list fails to load', async () => {
    server.use(http.get(`${BASE}/dev/feature-flags`, () => HttpResponse.error()));
    renderPage();

    expect(await screen.findByText(copy.loadFailed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: messages.admin.table.retry })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = renderPage();

    await screen.findByText('Catalog');
    expect(await axe(container)).toHaveNoViolations();
  });
});
