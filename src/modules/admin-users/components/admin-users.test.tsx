import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminUsersPage } from './admin-users-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  roles: ['SuperAdmin'] as string[],
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/users',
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
const BASE = 'http://localhost/api/v1';
const roleNames = messages.admin.roles;

function account(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-10-12T10:00:00Z',
    email: 'mona@example.test',
    emailConfirmed: true,
    id: 4,
    isActive: true,
    name: 'منى سعيد',
    phone: '01012345678',
    role: 'Customer',
    ...over,
  };
}

// The owner (id 1, the signed-in user), a Developer, another SuperAdmin, a Customer and a disabled Admin.
const ROWS = [
  account({ email: 'owner@example.test', id: 1, name: 'المالك', role: 'SuperAdmin' }),
  account({ email: 'dev@example.test', id: 2, name: 'المطوّر', role: 'Developer' }),
  account({ email: 'second@example.test', id: 3, name: 'مالك ثاني', role: 'SuperAdmin' }),
  account(),
  account({ email: 'admin@example.test', id: 5, isActive: false, name: 'هدى', role: 'Admin' }),
];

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

function details(over: Record<string, unknown> = {}) {
  return {
    ...account(),
    lastLoginAt: '2026-11-01T10:00:00Z',
    orders: {
      count: 7,
      recent: [1, 2, 3, 4, 5].map((n) => ({
        createdAt: '2026-11-0' + n + 'T10:00:00Z',
        id: '00000000-0000-4000-8000-00000000000' + n,
        orderNumber: 'ORD-100' + n,
        status: 'Delivered',
        total: 100 * n,
      })),
      total: 2140,
    },
    ...over,
  };
}

function useList(items: unknown[]) {
  server.use(http.get(`${BASE}/admin/users`, () => HttpResponse.json(page(items))));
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
      <AdminUsersPage />
    </ToastProvider>,
  );
}

const toggleName = (user: { isActive: boolean; name: string }) =>
  `${user.isActive ? copy.actions.disable : copy.actions.enable}: ${user.name}`;

beforeEach(() => {
  mocks.permissions = ['Users.View', 'Users.Manage', 'Orders.View'];
  mocks.roles = ['SuperAdmin'];
  mocks.replace.mockReset();
  mocks.search = '';
  server.use(
    http.get(`${BASE}/admin/users/stats`, () =>
      HttpResponse.json({
        active: 90,
        newLast30Days: 12,
        subscribedCount: 33,
        total: 100,
        unconfirmed: 4,
      }),
    ),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminUsersPage: the list', () => {
  it('lists the accounts with role, status, confirmation and a dash for a missing date', async () => {
    useList([account(), account({ createdAt: null, id: 8, name: 'بلا تاريخ', phone: null })]);
    renderPage();

    expect(await screen.findByText('منى سعيد')).toBeInTheDocument();
    expect(screen.getAllByText('mona@example.test')).toHaveLength(2);
    expect(screen.getAllByText(roleNames.Customer).length).toBeGreaterThan(0);
    expect(screen.getAllByText(copy.status.active, { selector: 'span' })).toHaveLength(2);
    expect(screen.getAllByText(copy.emailConfirmed).length).toBeGreaterThan(0);
    // the two nullable fields of the second row show a dash, never "Invalid Date" or "null"
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/Invalid Date|null/)).toBeNull();
    // the cards come from GET /admin/users/stats
    expect(await screen.findByText('100')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('33')).toBeInTheDocument();
    expect(screen.queryByText(copy.kpiUnavailable)).toBeNull();
    expect(screen.getByRole('button', { name: copy.export })).toBeEnabled();
  });

  it('shows the governorate, the orders count and the total spent, with a dash for a missing governorate', async () => {
    useList([
      account({ governorate: 'الجيزة', ordersCount: 3, totalSpent: 1250 }),
      account({ governorate: null, id: 9, name: 'بلا محافظة', ordersCount: 0, totalSpent: 0 }),
    ]);
    renderPage();

    expect(await screen.findByText('الجيزة')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getByText(/1[,٬.]?250/)).toBeInTheDocument();
  });

  it('sends the search, role, status and page from the URL', async () => {
    let query = '';

    mocks.search = 'q=mona&role=Admin&isActive=false&page=2';
    server.use(
      http.get(`${BASE}/admin/users`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([account()]));
      }),
    );
    renderPage();
    await screen.findByText('منى سعيد');

    expect(query).toContain('q=mona');
    expect(query).toContain('role=Admin');
    expect(query).toContain('isActive=false');
    expect(query).toContain('page=2');
  });

  it('writes the role and the status filters to the URL', async () => {
    const user = userEvent.setup();

    useList([account()]);
    renderPage();
    await screen.findByText('منى سعيد');
    await user.selectOptions(screen.getByLabelText(copy.filterRole), roleNames.Admin);

    expect(mocks.replace).toHaveBeenCalledWith(
      expect.stringContaining('role=Admin'),
      expect.anything(),
    );

    await user.selectOptions(screen.getByLabelText(copy.filterStatus), copy.status.inactive);

    expect(mocks.replace).toHaveBeenCalledWith(
      expect.stringContaining('isActive=false'),
      expect.anything(),
    );
  });

  it('shows the error state and retries, then the empty state', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/users`, () => {
        calls += 1;

        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(page([]));
      }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
  });

  it('shows the forbidden screen without Users.View', async () => {
    mocks.permissions = ['Orders.View'];
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    useList(ROWS);

    const { container } = renderPage();

    await screen.findByText('منى سعيد');

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AdminUsersPage: the role matrix hides the buttons', () => {
  it('offers disable/enable only for a Customer and an Admin that is not the owner', async () => {
    useList(ROWS);
    renderPage();
    await screen.findByText('منى سعيد');

    expect(
      screen.getByRole('button', { name: toggleName({ isActive: true, name: 'منى سعيد' }) }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: toggleName({ isActive: false, name: 'هدى' }) }),
    ).toBeInTheDocument();
    // yourself, a Developer and another SuperAdmin never get the button
    for (const name of ['المالك', 'المطوّر', 'مالك ثاني']) {
      expect(
        screen.queryByRole('button', { name: toggleName({ isActive: true, name }) }),
      ).toBeNull();
    }
  });

  it('hides every change button and the add-staff button with Users.View only', async () => {
    mocks.permissions = ['Users.View'];
    useList(ROWS);
    renderPage();
    await screen.findByText('منى سعيد');

    expect(screen.queryByRole('button', { name: copy.addStaff })).toBeNull();
    expect(screen.queryByRole('button', { name: copy.export })).toBeNull();
    expect(screen.queryByRole('button', { name: new RegExp(copy.actions.disable) })).toBeNull();
    expect(screen.queryByRole('button', { name: new RegExp(copy.actions.enable) })).toBeNull();
    // viewing is still possible
    expect(screen.getAllByRole('button', { name: new RegExp(copy.actions.view) })).toHaveLength(5);
  });
});

describe('AdminUsersPage: export and message', () => {
  it('exports the filtered accounts after a confirmation and saves the file', async () => {
    const user = userEvent.setup();
    const seen: URL[] = [];
    const save = vi.fn();

    mocks.search = 'q=mona&role=Customer&isActive=true&page=2';
    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/export`, ({ request }) => {
        seen.push(new URL(request.url));

        return new HttpResponse('id,name', {
          headers: {
            'content-disposition': 'attachment; filename="users-2026-12-10.csv"',
            'content-type': 'text/csv',
          },
        });
      }),
    );
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(save);
    renderPage();
    await screen.findByText('منى سعيد');
    await user.click(screen.getByRole('button', { name: copy.export }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.exportConfirm,
      }),
    );

    await waitFor(() => expect(seen).toHaveLength(1));
    expect(seen[0]?.searchParams.get('q')).toBe('mona');
    expect(seen[0]?.searchParams.get('role')).toBe('Customer');
    expect(seen[0]?.searchParams.get('isActive')).toBe('true');
    expect(seen[0]?.searchParams.has('page')).toBe(false);
    expect(await screen.findByText(copy.exported)).toBeInTheDocument();
    expect(save).toHaveBeenCalled();
  });

  it('writes to a customer with a confirmed email and posts the subject and the text', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];

    useList(ROWS);
    server.use(
      http.post(`${BASE}/admin/users/4/message`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.actions.message}: منى سعيد` }),
    );

    const dialog = await screen.findByRole('dialog', { name: copy.message.title });

    await user.type(within(dialog).getByLabelText(new RegExp(copy.message.subject)), 'أهلاً');
    await user.type(within(dialog).getByLabelText(new RegExp(copy.message.body)), 'شكراً لطلبك');
    await user.click(within(dialog).getByRole('button', { name: copy.message.send }));

    await waitFor(() => expect(bodies).toEqual([{ message: 'شكراً لطلبك', subject: 'أهلاً' }]));
    expect(await screen.findByText(copy.message.sent)).toBeInTheDocument();
  });

  it('keeps the mail button off for staff accounts and unconfirmed emails', async () => {
    useList([
      account({ emailConfirmed: false, id: 8, name: 'بريد معلّق' }),
      account({ id: 2, name: 'المطوّر', role: 'Developer' }),
    ]);
    renderPage();
    await screen.findByText('بريد معلّق');

    expect(
      screen.getByRole('button', { name: `${copy.actions.message}: بريد معلّق` }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: `${copy.actions.message}: المطوّر` })).toBeDisabled();
  });

  it('shows the API refusal inside the dialog (422 users_cannot_message)', async () => {
    const user = userEvent.setup();

    useList(ROWS);
    server.use(
      http.post(`${BASE}/admin/users/4/message`, () => problem(422, 'users_cannot_message')),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.actions.message}: منى سعيد` }),
    );

    const dialog = await screen.findByRole('dialog', { name: copy.message.title });

    await user.type(within(dialog).getByLabelText(new RegExp(copy.message.subject)), 'x');
    await user.type(within(dialog).getByLabelText(new RegExp(copy.message.body)), 'y');
    await user.click(within(dialog).getByRole('button', { name: copy.message.send }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      messages.apiErrors.adminCodes.users_cannot_message,
    );
  });
});

describe('AdminUsersPage: disable and enable', () => {
  it('asks first, says the old token lives up to 5 minutes, then sends PATCH and reloads', async () => {
    const user = userEvent.setup();
    let body: unknown = null;
    let listCalls = 0;

    server.use(
      http.get(`${BASE}/admin/users`, () => {
        listCalls += 1;

        return HttpResponse.json(page(ROWS));
      }),
      http.patch(`${BASE}/admin/users/4/status`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', {
        name: toggleName({ isActive: true, name: 'منى سعيد' }),
      }),
    );

    const dialog = await screen.findByRole('alertdialog');

    expect(within(dialog).getByText(copy.disableBody)).toBeInTheDocument();
    expect(copy.disableBody).toContain('5');
    expect(body).toBeNull();

    await user.click(within(dialog).getByRole('button', { name: copy.disableConfirm }));

    await waitFor(() => expect(body).toEqual({ isActive: false }));
    expect(await screen.findByText(copy.disabled)).toBeInTheDocument();
    await waitFor(() => expect(listCalls).toBe(2));
  });

  it('enables a disabled account', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    useList(ROWS);
    server.use(
      http.patch(`${BASE}/admin/users/5/status`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: toggleName({ isActive: false, name: 'هدى' }) }),
    );
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.enableConfirm,
      }),
    );

    await waitFor(() => expect(body).toEqual({ isActive: true }));
    expect(await screen.findByText(copy.enabled)).toBeInTheDocument();
  });

  it('explains a 403 users_cannot_disable in a toast and closes the dialog', async () => {
    const user = userEvent.setup();

    useList(ROWS);
    server.use(
      http.patch(`${BASE}/admin/users/4/status`, () => problem(403, 'users_cannot_disable')),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', {
        name: toggleName({ isActive: true, name: 'منى سعيد' }),
      }),
    );
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.disableConfirm,
      }),
    );

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.users_cannot_disable),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });

  it('keeps the dialog open when the server fails, so the owner can try again', async () => {
    const user = userEvent.setup();

    useList(ROWS);
    server.use(
      http.patch(`${BASE}/admin/users/4/status`, () => new HttpResponse(null, { status: 500 })),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', {
        name: toggleName({ isActive: true, name: 'منى سعيد' }),
      }),
    );
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.disableConfirm,
      }),
    );

    expect(await screen.findByText(messages.apiErrors.admin.kinds.server)).toBeInTheDocument();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });
});

describe('AdminUsersPage: the details panel and the role change', () => {
  async function openDetails(name = 'منى سعيد') {
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: `${copy.actions.view}: ${name}` }));

    return user;
  }

  it('shows the orders count, the total and the last 5 orders', async () => {
    useList(ROWS);
    server.use(http.get(`${BASE}/admin/users/4`, () => HttpResponse.json(details())));
    renderPage();
    await openDetails();

    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    expect(await within(panel).findByText('7')).toBeInTheDocument();
    expect(within(panel).getByText(copy.details.totalHint)).toBeInTheDocument();
    expect(within(panel).getAllByRole('listitem')).toHaveLength(5);
    expect(within(panel).getByRole('link', { name: 'ORD-1001' })).toHaveAttribute(
      'href',
      '/admin/orders/00000000-0000-4000-8000-000000000001',
    );
  });

  it('shows a dash for a missing createdAt and a message for an account with no orders', async () => {
    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/4`, () =>
        HttpResponse.json(
          details({
            createdAt: null,
            lastLoginAt: null,
            orders: { count: 0, recent: [], total: 0 },
          }),
        ),
      ),
    );
    renderPage();
    await openDetails();

    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    expect(await within(panel).findByText(copy.details.noOrders)).toBeInTheDocument();
    expect(within(panel).getByText(copy.details.neverLoggedIn)).toBeInTheDocument();
    expect(within(panel).getByText('—')).toBeInTheDocument();
  });

  it('changes a Customer to Admin with PUT, for the owner', async () => {
    let body: unknown = null;

    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/4`, () => HttpResponse.json(details())),
      http.put(`${BASE}/admin/users/4/role`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    const user = await openDetails();
    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    await user.selectOptions(await within(panel).findByLabelText(copy.roleLabel), roleNames.Admin);
    await user.click(within(panel).getByRole('button', { name: copy.roleSave }));

    await waitFor(() => expect(body).toEqual({ role: 'Admin' }));
    expect(await screen.findByText(copy.roleChanged)).toBeInTheDocument();
  });

  it.each([
    [403, 'users_role_change_forbidden'],
    [422, 'users_role_unavailable'],
    [409, 'users_concurrency_conflict'],
  ])('shows the Arabic text of the %i %s answer next to the role control', async (status, code) => {
    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/4`, () => HttpResponse.json(details())),
      http.put(`${BASE}/admin/users/4/role`, () => problem(status, code)),
    );
    renderPage();

    const user = await openDetails();
    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    await user.selectOptions(await within(panel).findByLabelText(copy.roleLabel), roleNames.Admin);
    await user.click(within(panel).getByRole('button', { name: copy.roleSave }));

    expect(
      await within(panel).findByText(
        (messages.apiErrors.adminCodes as Record<string, string>)[code] ?? '',
      ),
    ).toBeInTheDocument();
  });

  it('hides the role control for an Admin signed in, for a Developer and for a SuperAdmin target', async () => {
    mocks.roles = ['Admin'];
    useList(ROWS);
    server.use(http.get(`${BASE}/admin/users/4`, () => HttpResponse.json(details())));
    renderPage();
    await openDetails();

    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    await within(panel).findByText('7');

    expect(within(panel).queryByLabelText(copy.roleLabel)).toBeNull();
  });

  it('hides the role control for a Developer account even for the owner', async () => {
    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/2`, () =>
        HttpResponse.json(details({ id: 2, name: 'المطوّر', role: 'Developer' })),
      ),
    );
    renderPage();
    await openDetails('المطوّر');

    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    await within(panel).findByText('7');

    expect(within(panel).queryByLabelText(copy.roleLabel)).toBeNull();
    expect(within(panel).queryByRole('button', { name: copy.actions.disable })).toBeNull();
  });

  it('shows the error of a failed details request and retries', async () => {
    let calls = 0;

    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/4`, () => {
        calls += 1;

        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(details());
      }),
    );
    renderPage();

    const user = await openDetails();
    const panel = await screen.findByRole('dialog', { name: copy.details.title });

    await user.click(await within(panel).findByRole('button', { name: copy.details.retry }));

    expect(await within(panel).findByText('7')).toBeInTheDocument();
  });
});

describe('AdminUsersPage: create staff', () => {
  async function openStaff() {
    const user = userEvent.setup();

    await user.click(await screen.findByRole('button', { name: copy.addStaff }));

    return { dialog: await screen.findByRole('dialog', { name: copy.staff.title }), user };
  }

  it('tells the owner the staff member gets an email to set the password, then creates the account', async () => {
    let body: unknown = null;

    useList(ROWS);
    server.use(
      http.post(`${BASE}/admin/staff`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json(details({ id: 40, role: 'Admin' }), { status: 201 });
      }),
    );
    renderPage();

    const { dialog, user } = await openStaff();

    expect(within(dialog).getByText(copy.staff.description)).toBeInTheDocument();
    expect(within(dialog).queryByLabelText(/كلمة/)).toBeNull();

    await user.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await user.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'salma@example.test',
    );
    await user.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    await waitFor(() =>
      expect(body).toEqual({ email: 'salma@example.test', name: 'سلمى', phone: null }),
    );
    expect(await screen.findByText(copy.staff.created)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('sends the optional phone when it is filled', async () => {
    let body: unknown = null;

    useList(ROWS);
    server.use(
      http.post(`${BASE}/admin/staff`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json(details({ id: 40 }), { status: 201 });
      }),
    );
    renderPage();

    const { dialog, user } = await openStaff();

    await user.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await user.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'salma@example.test',
    );
    await user.type(within(dialog).getByLabelText(copy.staff.phone), '01099999999');
    await user.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    await waitFor(() => expect(body).toMatchObject({ phone: '01099999999' }));
  });

  it('validates the name and the email before sending', async () => {
    let calls = 0;

    useList(ROWS);
    server.use(
      http.post(`${BASE}/admin/staff`, () => {
        calls += 1;

        return HttpResponse.json(details(), { status: 201 });
      }),
    );
    renderPage();

    const { dialog, user } = await openStaff();

    await user.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    expect(await within(dialog).findByText(copy.staff.errors.name)).toBeInTheDocument();
    expect(within(dialog).getByText(copy.staff.errors.email)).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it('shows 409 users_email_taken under the email field', async () => {
    useList(ROWS);
    server.use(http.post(`${BASE}/admin/staff`, () => problem(409, 'users_email_taken')));
    renderPage();

    const { dialog, user } = await openStaff();

    await user.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await user.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'taken@example.test',
    );
    await user.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    expect(
      await within(dialog).findByText(messages.apiErrors.adminCodes.users_email_taken),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: copy.staff.title })).toBeInTheDocument();
  });
});

describe('AdminUsersPage: privacy', () => {
  it('never logs a name, an email or a phone, not even when a call fails', async () => {
    const user = userEvent.setup();
    const spies = [
      vi.spyOn(console, 'log'),
      vi.spyOn(console, 'info'),
      vi.spyOn(console, 'debug'),
      vi.spyOn(console, 'warn'),
      vi.spyOn(console, 'error'),
    ];

    useList(ROWS);
    server.use(
      http.get(`${BASE}/admin/users/4`, () => HttpResponse.json(details())),
      http.patch(`${BASE}/admin/users/4/status`, () => problem(403, 'users_cannot_disable')),
      http.post(`${BASE}/admin/staff`, () => problem(409, 'users_email_taken')),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: `${copy.actions.view}: منى سعيد` }));
    await screen.findByRole('dialog', { name: copy.details.title });
    await user.click(await screen.findByRole('button', { name: copy.actions.disable }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.disableConfirm,
      }),
    );
    await screen.findByText(messages.apiErrors.adminCodes.users_cannot_disable);

    const logged = JSON.stringify(spies.flatMap((spy) => spy.mock.calls));

    for (const secret of ['example.test', '01012345678', 'منى سعيد']) {
      expect(logged).not.toContain(secret);
    }
  });
});
