import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminPublisherStaffPage } from './publisher-staff-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/team/publishers',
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

const copy = messages.admin.usersPage;
const pub = messages.admin.teamPage.publishers;
const BASE = 'http://localhost/api/v1/admin';

const STAFF = [
  {
    email: 'omar@example.test',
    id: 11,
    isActive: true,
    name: 'عمر',
    phone: '01011112222',
    publishers: [
      { id: 2, name: 'دار النيل' },
      { id: 3, name: 'دار الشروق' },
    ],
  },
  {
    email: 'nada@example.test',
    id: 12,
    isActive: false,
    name: 'ندى',
    phone: null,
    publishers: [{ id: 3, name: 'دار الشروق' }],
  },
];

const OPTIONS = [
  { id: 1, isOwn: true, name: 'دار الأسمى' },
  { id: 2, isOwn: false, name: 'دار النيل' },
  { id: 3, isOwn: false, name: 'دار الشروق' },
  { id: 4, isOwn: false, name: 'دار الفكر' },
];

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function serve(items: unknown[] = STAFF) {
  server.use(
    http.get(`${BASE}/publisher-staff`, () => HttpResponse.json({ items })),
    http.get(`${BASE}/publishers/options`, () =>
      HttpResponse.json({
        hasNextPage: false,
        hasPreviousPage: false,
        items: OPTIONS,
        page: 1,
        pageSize: 100,
        totalCount: OPTIONS.length,
        totalPages: 1,
      }),
    ),
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminPublisherStaffPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Roles.Manage', 'Users.Manage'];
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminPublisherStaffPage: the list', () => {
  it('lists the staff with their publishers and status, and says the panel is not ready', async () => {
    serve();
    renderPage();

    expect(await screen.findByText('عمر')).toBeInTheDocument();
    expect(screen.getByText('ندى')).toBeInTheDocument();
    expect(screen.getAllByText('دار الشروق')).toHaveLength(2);
    expect(screen.getByText('دار النيل')).toBeInTheDocument();
    expect(screen.getByText(copy.status.inactive, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(pub.panelNote);
  });

  it('shows the empty state when nobody is linked yet', async () => {
    serve([]);
    renderPage();

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
  });

  it('shows the error state with a retry', async () => {
    server.use(http.get(`${BASE}/publisher-staff`, () => problem(500, 'server_error')));
    renderPage();

    expect(
      await screen.findByRole('button', { name: messages.admin.table.retry }),
    ).toBeInTheDocument();
  });

  it('is closed to someone without Roles.Manage', () => {
    mocks.permissions = ['Users.View'];
    renderPage();

    expect(screen.getByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('hides the row buttons without Users.Manage', async () => {
    mocks.permissions = ['Roles.Manage'];
    serve();
    renderPage();
    await screen.findByText('عمر');

    expect(screen.queryByRole('button', { name: `${pub.linkAction}: عمر` })).toBeNull();
    expect(screen.queryByRole('button', { name: new RegExp(copy.actions.disable) })).toBeNull();
  });

  it('has no axe violations', async () => {
    serve();

    const { container } = renderPage();

    await screen.findByText('عمر');

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AdminPublisherStaffPage: adding and relinking', () => {
  it('creates the account with the chosen publishers and never offers the house publisher', async () => {
    const bodies: unknown[] = [];

    serve();
    server.use(
      http.post(`${BASE}/publisher-staff`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json(STAFF[0], { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText('عمر');
    await userEvent.click(screen.getByRole('button', { name: pub.add }));

    const dialog = await screen.findByRole('dialog');

    expect(await within(dialog).findByLabelText('دار النيل')).toBeInTheDocument();
    expect(within(dialog).queryByLabelText('دار الأسمى')).toBeNull();
    await userEvent.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await userEvent.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'salma@example.test',
    );
    await userEvent.click(within(dialog).getByLabelText('دار الفكر'));
    await userEvent.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    await waitFor(() =>
      expect(bodies).toEqual([
        { email: 'salma@example.test', name: 'سلمى', phone: null, publisherIds: [4] },
      ]),
    );
    expect(await screen.findByText(pub.created)).toBeInTheDocument();
  });

  it('asks for at least one publisher and sends nothing without one', async () => {
    const bodies: unknown[] = [];

    serve();
    server.use(
      http.post(`${BASE}/publisher-staff`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json(STAFF[0], { status: 201 });
      }),
    );
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: pub.add }));

    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await userEvent.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'salma@example.test',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    expect(await within(dialog).findByText(pub.errors.publishers)).toBeInTheDocument();
    expect(bodies).toHaveLength(0);
  });

  it('shows a taken email under the email field', async () => {
    serve();
    server.use(http.post(`${BASE}/publisher-staff`, () => problem(409, 'users_email_taken')));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: pub.add }));

    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await userEvent.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'omar@example.test',
    );
    await userEvent.click(await within(dialog).findByLabelText('دار الفكر'));
    await userEvent.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    expect(
      await within(dialog).findByText(messages.apiErrors.adminCodes.users_email_taken),
    ).toBeInTheDocument();
  });

  it('shows the message for a publisher that does not exist anymore', async () => {
    serve();
    server.use(
      http.post(`${BASE}/publisher-staff`, () =>
        problem(422, 'publisher_staff_publisher_not_found'),
      ),
    );
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: pub.add }));

    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText(new RegExp(copy.staff.name)), 'سلمى');
    await userEvent.type(
      within(dialog).getByLabelText(new RegExp(copy.staff.email)),
      'salma@example.test',
    );
    await userEvent.click(await within(dialog).findByLabelText('دار الفكر'));
    await userEvent.click(within(dialog).getByRole('button', { name: copy.staff.submit }));

    expect(
      await within(dialog).findByText(
        messages.apiErrors.adminCodes.publisher_staff_publisher_not_found,
      ),
    ).toBeInTheDocument();
  });

  it('replaces the publishers of an account with exactly the chosen list', async () => {
    const bodies: unknown[] = [];

    serve();
    server.use(
      http.put(`${BASE}/publisher-staff/11/publishers`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json(STAFF[0]);
      }),
    );
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: `${pub.linkAction}: عمر` }));

    const dialog = await screen.findByRole('dialog');

    expect(await within(dialog).findByLabelText('دار الفكر')).not.toBeChecked();
    await userEvent.click(within(dialog).getByLabelText('دار الفكر'));
    await userEvent.click(within(dialog).getByLabelText('دار النيل'));
    await userEvent.click(within(dialog).getByRole('button', { name: pub.saveLinks }));

    await waitFor(() => expect(bodies).toEqual([{ publisherIds: [3, 4] }]));
    expect(await screen.findByText(pub.linksSaved)).toBeInTheDocument();
  });
});

describe('AdminPublisherStaffPage: status', () => {
  it('disables an active account after a confirmation', async () => {
    const bodies: unknown[] = [];

    serve();
    server.use(
      http.patch(`${BASE}/users/11/status`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: `${copy.actions.disable}: عمر` }),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.disableConfirm,
      }),
    );

    await waitFor(() => expect(bodies).toEqual([{ isActive: false }]));
    expect(await screen.findByText(copy.disabled)).toBeInTheDocument();
  });
});
