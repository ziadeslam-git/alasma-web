import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminTeamPage } from './admin-team-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  roles: ['SuperAdmin'] as string[],
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/team',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(mocks.search),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], id: 1, permissions: mocks.permissions, roles: mocks.roles },
    }),
  };
});

const copy = messages.admin.usersPage;
const team = messages.admin.teamPage;
const BASE = 'http://localhost/api/v1/admin';

function admin(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-10-12T10:00:00Z',
    email: 'huda@example.test',
    emailConfirmed: true,
    id: 5,
    isActive: true,
    name: 'هدى',
    phone: '01012345678',
    role: 'Admin',
    ...over,
  };
}

function page(items: unknown[]) {
  return {
    hasNextPage: false,
    hasPreviousPage: false,
    items,
    page: 1,
    pageSize: 20,
    totalCount: items.length,
    totalPages: 1,
  };
}

function serveList(items: unknown[], seen: URL[] = []) {
  server.use(
    http.get(`${BASE}/users`, ({ request }) => {
      seen.push(new URL(request.url));

      return HttpResponse.json(page(items));
    }),
  );
}

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminTeamPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Users.View', 'Users.Manage', 'Roles.Manage'];
  mocks.roles = ['SuperAdmin'];
  mocks.replace.mockReset();
  mocks.search = '';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminTeamPage: the list', () => {
  it('asks for the Admin accounts first and shows them with their role and status', async () => {
    const seen: URL[] = [];

    serveList([admin(), admin({ id: 6, isActive: false, name: 'سلمى' })], seen);
    renderPage();

    expect(await screen.findByText('هدى')).toBeInTheDocument();
    expect(screen.getByText('سلمى')).toBeInTheDocument();
    expect(seen[0]?.searchParams.get('role')).toBe('Admin');
    expect(screen.getAllByText(copy.status.inactive, { selector: 'span' })).toHaveLength(1);
    expect(screen.getByLabelText(copy.filterRole)).toHaveValue('Admin');
  });

  it('sends the role, status, search and page of the URL', async () => {
    mocks.search = 'role=Developer&isActive=false&q=mona&page=2';

    const seen: URL[] = [];

    serveList([admin({ name: 'مطوّر', role: 'Developer' })], seen);
    renderPage();
    await screen.findByText('مطوّر');

    const params = seen[0]?.searchParams;

    expect(params?.get('role')).toBe('Developer');
    expect(params?.get('isActive')).toBe('false');
    expect(params?.get('q')).toBe('mona');
    expect(params?.get('page')).toBe('2');
  });

  it('ignores a role of the URL that is not a staff role', async () => {
    mocks.search = 'role=Customer';

    const seen: URL[] = [];

    serveList([admin()], seen);
    renderPage();
    await screen.findByText('هدى');

    expect(seen[0]?.searchParams.get('role')).toBe('Admin');
  });

  it('puts a chosen role into the URL and drops it for the default one', async () => {
    serveList([admin()]);
    renderPage();
    await screen.findByText('هدى');
    await userEvent.selectOptions(screen.getByLabelText(copy.filterRole), 'Developer');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('role=Developer');
  });

  it('links to the publisher staff tab with Roles.Manage and hides it without', async () => {
    serveList([admin()]);

    const { unmount } = renderPage();

    expect(await screen.findByRole('link', { name: team.tabs.publishers })).toHaveAttribute(
      'href',
      '/admin/team/publishers',
    );
    unmount();

    mocks.permissions = ['Users.View'];
    serveList([admin()]);
    renderPage();
    await screen.findByText('هدى');

    expect(screen.queryByRole('link', { name: team.tabs.publishers })).toBeNull();
  });

  it('shows the error state with a retry', async () => {
    server.use(http.get(`${BASE}/users`, () => problem(500, 'server_error')));
    renderPage();

    expect(await screen.findByRole('button', { name: /إعادة|حاول/ })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    serveList([admin()]);

    const { container } = renderPage();

    await screen.findByText('هدى');

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AdminTeamPage: permissions', () => {
  it('hides the add, status and remove buttons and the permissions link without the permissions', async () => {
    mocks.permissions = ['Users.View'];
    serveList([admin()]);
    renderPage();
    await screen.findByText('هدى');

    expect(screen.queryByRole('button', { name: team.addAdmin })).toBeNull();
    expect(screen.queryByRole('link', { name: team.permissionsLink })).toBeNull();
    expect(screen.queryByRole('button', { name: `${team.remove.action}: هدى` })).toBeNull();
    expect(screen.queryByRole('button', { name: `${copy.actions.disable}: هدى` })).toBeNull();
  });

  it('links to the role permissions for an account that may open them', async () => {
    serveList([admin()]);
    renderPage();
    await screen.findByText('هدى');

    expect(screen.getByRole('link', { name: team.permissionsLink })).toHaveAttribute(
      'href',
      '/admin/permissions',
    );
  });

  it('offers no status or remove button for the owner or a Developer row', async () => {
    serveList([
      admin({ id: 1, name: 'المالك', role: 'SuperAdmin' }),
      admin({ id: 2, name: 'المطوّر', role: 'Developer' }),
    ]);
    renderPage();
    await screen.findByText('المالك');

    expect(screen.queryByRole('button', { name: new RegExp(`${team.remove.action}`) })).toBeNull();
    expect(screen.queryByRole('button', { name: new RegExp(copy.actions.disable) })).toBeNull();
  });

  it('links an Admin row to that account permissions page, and only with Roles.Manage', async () => {
    serveList([admin(), admin({ id: 2, name: 'المطوّر', role: 'Developer' })]);

    const { unmount } = renderPage();

    expect(await screen.findByRole('link', { name: `${team.permissionsOf}: هدى` })).toHaveAttribute(
      'href',
      '/admin/team/5',
    );
    expect(screen.queryByRole('link', { name: `${team.permissionsOf}: المطوّر` })).toBeNull();
    unmount();

    mocks.permissions = ['Users.View', 'Users.Manage'];
    serveList([admin()]);
    renderPage();
    await screen.findByText('هدى');

    expect(screen.queryByRole('link', { name: `${team.permissionsOf}: هدى` })).toBeNull();
  });

  it('offers the remove button only to the owner role', async () => {
    mocks.roles = ['Admin'];
    serveList([admin()]);
    renderPage();
    await screen.findByText('هدى');

    expect(screen.queryByRole('button', { name: `${team.remove.action}: هدى` })).toBeNull();
    expect(
      screen.getByRole('button', { name: `${copy.actions.disable}: هدى` }),
    ).toBeInTheDocument();
  });
});

describe('AdminTeamPage: changing an account', () => {
  it('disables an active account after a confirmation', async () => {
    const bodies: unknown[] = [];

    serveList([admin()]);
    server.use(
      http.patch(`${BASE}/users/5/status`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: `${copy.actions.disable}: هدى` }),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.disableConfirm,
      }),
    );

    await waitFor(() => expect(bodies).toEqual([{ isActive: false }]));
    expect(await screen.findByText(copy.disabled)).toBeInTheDocument();
  });

  it('enables a disabled account after a confirmation', async () => {
    const bodies: unknown[] = [];

    serveList([admin({ isActive: false })]);
    server.use(
      http.patch(`${BASE}/users/5/status`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: `${copy.actions.enable}: هدى` }),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.enableConfirm,
      }),
    );

    await waitFor(() => expect(bodies).toEqual([{ isActive: true }]));
    expect(await screen.findByText(copy.enabled)).toBeInTheDocument();
  });

  it('takes the admin role away (Customer) after a confirmation and reads the list again', async () => {
    const bodies: unknown[] = [];
    let reads = 0;

    server.use(
      http.get(`${BASE}/users`, () => {
        reads += 1;

        return HttpResponse.json(page(reads === 1 ? [admin()] : []));
      }),
      http.put(`${BASE}/users/5/role`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: `${team.remove.action}: هدى` }),
    );

    const dialog = await screen.findByRole('alertdialog');

    expect(within(dialog).getByText(team.remove.body)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: team.remove.confirm }));

    await waitFor(() => expect(bodies).toEqual([{ role: 'Customer' }]));
    expect(await screen.findByText(team.remove.done)).toBeInTheDocument();
    await waitFor(() => expect(reads).toBeGreaterThan(1));
  });

  it('shows the Arabic message of a refused role change and closes the dialog', async () => {
    serveList([admin()]);
    server.use(http.put(`${BASE}/users/5/role`, () => problem(403, 'users_role_change_forbidden')));
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: `${team.remove.action}: هدى` }),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: team.remove.confirm,
      }),
    );

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.users_role_change_forbidden),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });
});

describe('AdminTeamPage: adding an admin', () => {
  it('creates the account from the name and email and reads the list again', async () => {
    const bodies: unknown[] = [];
    let reads = 0;

    server.use(
      http.get(`${BASE}/users`, () => {
        reads += 1;

        return HttpResponse.json(page([admin()]));
      }),
      http.post(`${BASE}/staff`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json(admin({ id: 9, name: 'جديد' }), { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText('هدى');
    await userEvent.click(screen.getByRole('button', { name: team.addAdmin }));

    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'جديد');
    await userEvent.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'new@example.test',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    await waitFor(() =>
      expect(bodies).toEqual([{ email: 'new@example.test', name: 'جديد', phone: null }]),
    );
    expect(await screen.findByText(copy.staff.created)).toBeInTheDocument();
    await waitFor(() => expect(reads).toBeGreaterThan(1));
  });
});

describe('AdminTeamPage: why an admin could not be added', () => {
  async function submit(answer: () => Response, phone?: string) {
    let sent = 0;

    server.use(
      http.get(`${BASE}/users`, () => HttpResponse.json(page([admin()]))),
      http.post(`${BASE}/staff`, () => {
        sent += 1;

        return answer();
      }),
    );
    renderPage();
    await screen.findByText('هدى');
    await userEvent.click(screen.getByRole('button', { name: team.addAdmin }));

    const dialog = within(await screen.findByRole('dialog'));

    await userEvent.type(dialog.getByLabelText(new RegExp(copy.staff.name)), 'جديد');
    await userEvent.type(dialog.getByLabelText(new RegExp(copy.staff.email)), 'new@example.test');
    if (phone) await userEvent.type(dialog.getByLabelText(new RegExp(copy.staff.phone)), phone);
    await userEvent.click(dialog.getByRole('button', { name: copy.staff.submit }));

    return { dialog, sent: () => sent };
  }

  const problem = (status: number, extra: Record<string, unknown>) => () =>
    HttpResponse.json(
      { status, title: 'x', ...extra },
      { headers: { 'content-type': 'application/problem+json' }, status },
    );

  it('refuses a phone that is not an Egyptian mobile before sending', async () => {
    const { dialog, sent } = await submit(problem(500, {}), '0223456789');

    expect(dialog.getByText(copy.staff.errors.phone)).toBeInTheDocument();
    expect(sent()).toBe(0);
  });

  it('shows each field of a 400 under that field', async () => {
    const { dialog } = await submit(problem(400, { errors: { Phone: ['bad'] } }), '01012345678');

    expect(await dialog.findByText(copy.staff.errors.phone)).toBeInTheDocument();
    expect(dialog.queryByRole('alert')).toHaveTextContent(copy.staff.errors.phone);
  });

  it('says the address already has an account', async () => {
    const { dialog } = await submit(problem(409, { code: 'users_email_taken' }));

    expect(await dialog.findByText(copy.staff.errors.emailTaken)).toBeInTheDocument();
  });

  it('gives the correlation id of a server failure', async () => {
    const { dialog } = await submit(problem(500, { correlationId: 'web-123' }));

    expect(await dialog.findByText('web-123')).toBeInTheDocument();
  });
});
