import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';

import { fillTemplate } from '../lib/access';
import { AdminUserPermissionsPage } from './user-permissions-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/team/5',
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
      user: { features: [], id: 1, permissions: mocks.permissions, roles: ['SuperAdmin'] },
    }),
  };
});

const copy = messages.admin.permissionsPage;
const user = copy.user;
const BASE = 'http://localhost/api/v1/admin';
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
    descriptionAr: 'إدارة الأوامر',
    group: 'التقارير',
    isGrantable: true,
    isSensitive: false,
    key: 'Reports.View',
    nameAr: 'عرض التقارير',
  },
  {
    descriptionAr: 'التحكم في صلاحيات الأدمن',
    group: 'الإعدادات',
    isGrantable: false,
    isSensitive: true,
    key: 'Roles.Manage',
    nameAr: 'إدارة الأدوار والصلاحيات',
  },
];

// Orders.View follows the role (on), Payments.Review is an extra the account was given, Reports.View was taken away.
const PERMISSIONS = [
  { blockedByFeature: false, enabled: true, fromRole: true, key: 'Orders.View', override: null },
  {
    blockedByFeature: false,
    enabled: true,
    fromRole: false,
    key: 'Payments.Review',
    override: true,
  },
  { blockedByFeature: false, enabled: false, fromRole: true, key: 'Reports.View', override: false },
  { blockedByFeature: false, enabled: false, fromRole: false, key: 'Roles.Manage', override: null },
];

const ACCOUNT = {
  createdAt: '2026-10-12T10:00:00Z',
  email: 'huda@example.test',
  emailConfirmed: true,
  id: 5,
  isActive: true,
  lastLoginAt: null,
  name: 'هدى',
  orders: { count: 0, recent: [], total: 0 },
  phone: null,
  role: 'Admin',
};

const toggleName = (name: string) => fillTemplate(copy.permissions.toggleLabel, { name });
const resetName = (name: string) => fillTemplate(user.resetLabel, { name });

type Patch = { enabled: boolean };

function problem(status: number, code: string) {
  return HttpResponse.json({ code, status, title: code }, { headers: PROBLEM, status });
}

function serve(over: { failPatch?: boolean; history?: unknown[]; seen?: URL[] } = {}) {
  const patches: { body: Patch; permission: string }[] = [];

  server.use(
    http.get(`${BASE}/users/5`, () => HttpResponse.json(ACCOUNT)),
    http.get(`${BASE}/permissions/catalog`, () => HttpResponse.json(CATALOG)),
    http.get(`${BASE}/users/5/permissions`, () =>
      HttpResponse.json({ permissions: PERMISSIONS, role: 'Admin', userId: 5 }),
    ),
    http.get(`${BASE}/audit-logs`, ({ request }) => {
      over.seen?.push(new URL(request.url));

      return HttpResponse.json({
        hasNextPage: false,
        hasPreviousPage: false,
        items: over.history ?? [],
        page: 1,
        pageSize: 20,
        totalCount: over.history?.length ?? 0,
        totalPages: 1,
      });
    }),
    http.patch(`${BASE}/users/5/permissions/:permission`, async ({ params, request }) => {
      const body = (await request.json()) as Patch;

      patches.push({ body, permission: String(params.permission) });

      if (over.failPatch) return problem(500, 'server_error');

      const held = PERMISSIONS.find((item) => item.key === params.permission);

      return HttpResponse.json({
        blockedByFeature: false,
        enabled: body.enabled,
        fromRole: held?.fromRole ?? false,
        key: String(params.permission),
        override: body.enabled === held?.fromRole ? null : body.enabled,
      });
    }),
  );

  return patches;
}

function renderPage(id = '5') {
  return render(
    <ToastProvider label="toasts">
      <AdminUserPermissionsPage id={id} />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Roles.Manage', 'Audit.View'];
});

describe('AdminUserPermissionsPage', () => {
  it('shows the account and, for each permission, whether it comes from the role or an override', async () => {
    serve();
    renderPage();

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: fillTemplate(user.title, { name: 'هدى' }),
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('huda@example.test')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: toggleName('عرض الطلبات') })).toBeChecked();
    expect(screen.getByRole('switch', { name: toggleName('مراجعة المدفوعات') })).toBeChecked();
    expect(screen.getByRole('switch', { name: toggleName('عرض التقارير') })).not.toBeChecked();
    expect(screen.getAllByText(user.source.role).length).toBeGreaterThan(0);
    expect(screen.getByText(user.source.granted)).toBeInTheDocument();
    expect(screen.getByText(user.source.removed)).toBeInTheDocument();
  });

  it('never lets Roles.Manage be switched on', async () => {
    serve();
    renderPage();

    expect(
      await screen.findByRole('switch', { name: toggleName('إدارة الأدوار والصلاحيات') }),
    ).toBeDisabled();
  });

  it('saves a plain permission for the account at once and says it saved', async () => {
    const patches = serve();

    renderPage();
    await userEvent.click(await screen.findByRole('switch', { name: toggleName('عرض الطلبات') }));

    await waitFor(() =>
      expect(patches).toEqual([{ body: { enabled: false }, permission: 'Orders.View' }]),
    );
    expect(await screen.findByText(copy.saved)).toBeInTheDocument();
    expect(screen.getAllByText(user.source.removed, { selector: 'span' })).toHaveLength(2);
  });

  it('asks before granting a sensitive permission, and saves nothing on cancel', async () => {
    const patches = serve();
    const actor = userEvent.setup();

    renderPage();
    // Payments.Review is already granted here, so take it away first (never asks) and then grant it again (asks).
    await actor.click(await screen.findByRole('switch', { name: toggleName('مراجعة المدفوعات') }));
    await waitFor(() => expect(patches).toHaveLength(1));
    await actor.click(screen.getByRole('switch', { name: toggleName('مراجعة المدفوعات') }));

    const dialog = await screen.findByRole('alertdialog');

    expect(
      within(dialog).getByText(
        fillTemplate(user.sensitiveDescription, { name: 'مراجعة المدفوعات' }),
      ),
    ).toBeInTheDocument();
    await actor.click(within(dialog).getByRole('button', { name: /إلغاء/ }));

    expect(patches).toHaveLength(1);
  });

  it('puts one override back to the role value with a single PATCH', async () => {
    const patches = serve();

    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: resetName('عرض التقارير') }));

    await waitFor(() =>
      expect(patches).toEqual([{ body: { enabled: true }, permission: 'Reports.View' }]),
    );
  });

  it('has no reset button for a permission that follows the role', async () => {
    serve();
    renderPage();
    await screen.findByRole('heading', { level: 1 });

    expect(screen.queryByRole('button', { name: resetName('عرض الطلبات') })).toBeNull();
  });

  it('puts the switch back and says why when the save fails', async () => {
    serve({ failPatch: true });
    renderPage();
    await userEvent.click(await screen.findByRole('switch', { name: toggleName('عرض الطلبات') }));

    await waitFor(() =>
      expect(screen.getByRole('switch', { name: toggleName('عرض الطلبات') })).toBeChecked(),
    );
    expect(screen.queryByText(copy.saved)).toBeNull();
  });

  it('reads the audit log of this account only, when the viewer has Audit.View', async () => {
    const seen: URL[] = [];

    serve({ seen });
    renderPage();
    await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(seen.length).toBeGreaterThan(0));

    expect(seen[0]?.searchParams.get('entity')).toBe('UserPermissionOverride');
    expect(seen[0]?.searchParams.get('q')).toBe('5');
    expect(screen.getByText(user.historyTitle)).toBeInTheDocument();
  });

  it('hides the history without Audit.View', async () => {
    mocks.permissions = ['Roles.Manage'];

    const seen: URL[] = [];

    serve({ seen });
    renderPage();
    await screen.findByRole('heading', { level: 1 });

    expect(screen.queryByText(user.historyTitle)).toBeNull();
    expect(seen).toHaveLength(0);
  });

  it('shows the message for an account that is not an Admin, without a retry button', async () => {
    server.use(
      http.get(`${BASE}/users/5`, () => HttpResponse.json(ACCOUNT)),
      http.get(`${BASE}/permissions/catalog`, () => HttpResponse.json(CATALOG)),
      http.get(`${BASE}/users/5/permissions`, () => problem(403, 'roles_role_not_manageable')),
    );
    renderPage();

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.roles_role_not_manageable),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: messages.admin.table.retry })).toBeNull();
  });

  it('shows the not-found message for an unknown account', async () => {
    server.use(
      http.get(`${BASE}/users/5`, () => problem(404, 'users_not_found')),
      http.get(`${BASE}/permissions/catalog`, () => HttpResponse.json(CATALOG)),
      http.get(`${BASE}/users/5/permissions`, () => problem(404, 'users_not_found')),
    );
    renderPage();

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.users_not_found),
    ).toBeInTheDocument();
  });

  it('answers a malformed id with the not-found message and no request', () => {
    renderPage('abc');

    expect(screen.getByText(messages.apiErrors.adminCodes.users_not_found)).toBeInTheDocument();
  });

  it('is closed to someone without Roles.Manage', () => {
    mocks.permissions = ['Users.View'];
    renderPage();

    expect(screen.getByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    serve();

    const { container } = renderPage();

    await screen.findByRole('heading', { level: 1 });

    expect(await axe(container)).toHaveNoViolations();
  });
});
