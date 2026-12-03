import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';
import { ToastProvider } from '@/shared/ui/toast';

import { fillTemplate } from '../lib/access';
import { AdminPermissionsPage } from './permissions-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/permissions',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['SuperAdmin'] },
    }),
  };
});

const copy = messages.admin.permissionsPage;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };

const CATALOG = [
  {
    descriptionAr: 'عرض الطلبات',
    group: 'الطلبات',
    isGrantable: true,
    isSensitive: false,
    key: 'Orders.View',
    nameAr: 'عرض الطلبات',
  },
  {
    descriptionAr: 'قبول أو رفض إيصالات التحويل',
    group: 'المدفوعات',
    isGrantable: true,
    isSensitive: true,
    key: 'Payments.Review',
    nameAr: 'مراجعة المدفوعات',
  },
  {
    descriptionAr: 'التحكم في صلاحيات الأدمن',
    group: 'الإعدادات والتقارير',
    isGrantable: false,
    isSensitive: true,
    key: 'Roles.Manage',
    nameAr: 'إدارة الأدوار والصلاحيات',
  },
];

const PERMISSIONS = [
  { blockedByFeature: false, enabled: true, key: 'Orders.View' },
  { blockedByFeature: false, enabled: false, key: 'Payments.Review' },
  { blockedByFeature: false, enabled: false, key: 'Roles.Manage' },
];

const FEATURES = [
  {
    basic: [{ enabled: true, key: 'Orders.View' }],
    blockedByDeveloperFlag: false,
    key: 'orders',
    nameAr: 'الطلبات',
    sensitive: [{ enabled: false, key: 'Payments.Review' }],
    state: 'Partial',
  },
  {
    basic: [{ enabled: false, key: 'Reports.View' }],
    blockedByDeveloperFlag: true,
    key: 'reports',
    nameAr: 'الداشبورد والتقارير',
    sensitive: [],
    state: 'Off',
  },
];

const HISTORY = {
  hasNextPage: false,
  hasPreviousPage: false,
  items: [
    {
      change: 'Granted',
      changedAt: '2026-11-01T10:00:00Z',
      changedByName: 'المالك',
      changedByUserId: 1,
      id: 1,
      permission: 'Orders.View',
      role: 'Admin',
    },
    {
      change: 'Revoked',
      changedAt: '2026-11-02T10:00:00Z',
      changedByName: null,
      changedByUserId: null,
      id: 2,
      permission: 'Payments.Review',
      role: 'Admin',
    },
  ],
  page: 1,
  pageSize: 10,
  totalCount: 2,
  totalPages: 1,
};

const toggleName = (name: string) => fillTemplate(copy.permissions.toggleLabel, { name });
const featureToggleName = (name: string) => fillTemplate(copy.features.toggleLabel, { name });

type Patch = { enabled: boolean };

function serve(over: { failPatch?: boolean } = {}) {
  const patches: { body: Patch; permission: string }[] = [];

  server.use(
    http.get(`${BASE}/admin/permissions/catalog`, () => HttpResponse.json(CATALOG)),
    http.get(`${BASE}/admin/roles/Admin/permissions`, () =>
      HttpResponse.json({ permissions: PERMISSIONS, role: 'Admin' }),
    ),
    http.get(`${BASE}/admin/roles/Admin/features`, () =>
      HttpResponse.json({ features: FEATURES, role: 'Admin' }),
    ),
    http.get(`${BASE}/admin/roles/Admin/permissions/history`, () => HttpResponse.json(HISTORY)),
    http.patch(`${BASE}/admin/roles/Admin/permissions/:permission`, async ({ params, request }) => {
      const body = (await request.json()) as Patch;

      patches.push({ body, permission: String(params.permission) });

      if (over.failPatch) {
        return HttpResponse.json(
          { code: 'server_error', status: 500, title: 'x' },
          { headers: PROBLEM, status: 500 },
        );
      }

      return HttpResponse.json({
        blockedByFeature: false,
        enabled: body.enabled,
        key: String(params.permission),
      });
    }),
  );

  return patches;
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminPermissionsPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Roles.Manage'];
});

describe('AdminPermissionsPage', () => {
  it('shows the feature switches, the permissions and the history, with the note for every admin', async () => {
    serve();
    renderPage();

    expect(await screen.findByRole('switch', { name: toggleName('عرض الطلبات') })).toBeChecked();
    expect(screen.getByRole('switch', { name: toggleName('مراجعة المدفوعات') })).not.toBeChecked();
    expect(screen.getByText(copy.roleNote)).toBeInTheDocument();
    expect(await screen.findByText(copy.history.change.Granted)).toBeInTheDocument();
    expect(await screen.findByText(copy.history.system)).toBeInTheDocument();
  });

  it('shows a Partial feature as partial and a developer-locked one dimmed and not switchable', async () => {
    serve();
    renderPage();

    await screen.findByRole('switch', { name: featureToggleName('الطلبات') });

    expect(screen.getByText(copy.features.states.Partial)).toBeInTheDocument();
    expect(
      screen.getByRole('switch', { name: featureToggleName('الداشبورد والتقارير') }),
    ).toBeDisabled();
    expect(screen.getByText(copy.features.blocked)).toBeInTheDocument();
  });

  it('never lets Roles.Manage be switched on', async () => {
    serve();
    renderPage();

    expect(
      await screen.findByRole('switch', { name: toggleName('إدارة الأدوار والصلاحيات') }),
    ).toBeDisabled();
    expect(screen.getByText(copy.permissions.notGrantable)).toBeInTheDocument();
  });

  it('saves a plain permission at once, and switching it off never asks', async () => {
    const patches = serve();
    const user = userEvent.setup();

    renderPage();
    await user.click(await screen.findByRole('switch', { name: toggleName('عرض الطلبات') }));

    await waitFor(() =>
      expect(patches).toEqual([{ body: { enabled: false }, permission: 'Orders.View' }]),
    );
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(await screen.findByText(copy.saved)).toBeInTheDocument();
  });

  it('asks before granting a sensitive permission, and saves nothing on cancel', async () => {
    const patches = serve();
    const user = userEvent.setup();

    renderPage();
    await user.click(await screen.findByRole('switch', { name: toggleName('مراجعة المدفوعات') }));

    const dialog = await screen.findByRole('alertdialog');

    expect(within(dialog).getByText(copy.sensitiveConfirm.title)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: messages.admin.confirm.cancel }));

    expect(patches).toEqual([]);

    await user.click(screen.getByRole('switch', { name: toggleName('مراجعة المدفوعات') }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.sensitiveConfirm.confirm,
      }),
    );

    await waitFor(() =>
      expect(patches).toEqual([{ body: { enabled: true }, permission: 'Payments.Review' }]),
    );
  });

  it('switches a feature on without asking: the API grants only its basic permissions', async () => {
    serve();

    const bodies: Patch[] = [];

    server.use(
      http.patch(`${BASE}/admin/roles/Admin/features/:feature`, async ({ request }) => {
        bodies.push((await request.json()) as Patch);

        return HttpResponse.json({ ...FEATURES[0], state: 'On' });
      }),
    );

    const user = userEvent.setup();

    renderPage();
    await user.click(await screen.findByRole('switch', { name: featureToggleName('الطلبات') }));

    await waitFor(() => expect(bodies).toEqual([{ enabled: true }]));
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('puts the switch back and says why when the save fails', async () => {
    serve({ failPatch: true });
    const user = userEvent.setup();

    renderPage();
    await user.click(await screen.findByRole('switch', { name: toggleName('عرض الطلبات') }));

    await waitFor(() =>
      expect(screen.getByRole('switch', { name: toggleName('عرض الطلبات') })).toBeChecked(),
    );
    expect(screen.queryByText(copy.saved)).toBeNull();
  });

  it('asks strongly before resetting to the default', async () => {
    serve();
    const user = userEvent.setup();

    renderPage();
    await user.click(await screen.findByRole('button', { name: copy.reset.button }));

    const dialog = await screen.findByRole('alertdialog');

    expect(within(dialog).getByText(copy.reset.title)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: copy.reset.confirm })).toBeInTheDocument();
  });

  it('shows the message for a role that cannot be managed, without a retry button', async () => {
    server.use(
      http.get(`${BASE}/admin/permissions/catalog`, () =>
        HttpResponse.json(
          { code: 'roles_role_not_manageable', status: 403, title: 'x' },
          { headers: PROBLEM, status: 403 },
        ),
      ),
      http.get(`${BASE}/admin/roles/Admin/permissions`, () =>
        HttpResponse.json({ permissions: [], role: 'Admin' }),
      ),
      http.get(`${BASE}/admin/roles/Admin/features`, () =>
        HttpResponse.json({ features: [], role: 'Admin' }),
      ),
    );
    renderPage();

    expect(await screen.findByText(copy.loadFailed)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: messages.admin.table.retry })).toBeNull();
  });

  it('shows the message for an unknown role', async () => {
    server.use(
      http.get(`${BASE}/admin/permissions/catalog`, () => HttpResponse.json(CATALOG)),
      http.get(`${BASE}/admin/roles/Admin/permissions`, () =>
        HttpResponse.json(
          { code: 'roles_role_unknown', status: 404, title: 'x' },
          { headers: PROBLEM, status: 404 },
        ),
      ),
      http.get(`${BASE}/admin/roles/Admin/features`, () =>
        HttpResponse.json({ features: [], role: 'Admin' }),
      ),
    );
    renderPage();

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.roles_role_unknown),
    ).toBeInTheDocument();
  });

  it('is closed to someone without Roles.Manage', () => {
    mocks.permissions = ['Orders.View'];
    serve();
    renderPage();

    expect(screen.getByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    serve();

    const { container } = renderPage();

    await screen.findByRole('switch', { name: toggleName('عرض الطلبات') });
    await screen.findByText(copy.history.change.Granted);

    expect(await axe(container)).toHaveNoViolations();
  });
});
