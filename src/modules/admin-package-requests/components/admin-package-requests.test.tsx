import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminPackageRequestsPage } from './admin-package-requests-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/publishing-requests',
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
      user: { features: [], id: 1, permissions: mocks.permissions, roles: ['SuperAdmin'] },
    }),
  };
});

const copy = messages.admin.requestsPage;
const BASE = 'http://localhost/api/v1/admin';
const AUTHOR = 'سلمى أحمد';
const EMAIL = 'salma.author@example.test';
const PHONE = '01098765432';

function item(over: Record<string, unknown> = {}) {
  return {
    authorName: AUTHOR,
    createdAt: '2026-10-11T10:00:00Z',
    email: EMAIL,
    hasFile: true,
    id: 7,
    manuscriptTypeName: 'رواية',
    package: { price: 4500, section: 'سنة واحدة', title: 'الباقة الذهبية' },
    phone: PHONE,
    status: 'New',
    workTitle: 'ليالي القاهرة',
    ...over,
  };
}

function detail(over: Record<string, unknown> = {}) {
  return {
    ...item(),
    adminNotes: null,
    handledBy: null,
    manuscriptTypeId: 3,
    notes: 'ملاحظة من المؤلفة',
    packageId: 10,
    synopsis: 'قصة عن القاهرة القديمة.',
    updatedAt: null,
    userId: 40,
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

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

const COUNTS = { accepted: 3, completed: 1, contacted: 2, new: 5, rejected: 4, total: 15 };

function serveList(items: unknown[]) {
  server.use(
    http.get(`${BASE}/package-requests`, () => HttpResponse.json(page(items))),
    http.get(`${BASE}/package-requests/counts`, () => HttpResponse.json(COUNTS)),
    http.get(`${BASE}/packages`, () =>
      HttpResponse.json(page([{ id: 10, title: 'الباقة الذهبية' }])),
    ),
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminPackageRequestsPage />
    </ToastProvider>,
  );
}

async function openDetails(status: string, over: Record<string, unknown> = {}) {
  const user = userEvent.setup();

  serveList([item({ status })]);
  server.use(
    http.get(`${BASE}/package-requests/7`, () => HttpResponse.json(detail({ status, ...over }))),
  );
  renderPage();
  await user.click(await screen.findByRole('button', { name: `${copy.actions.view}: ${AUTHOR}` }));

  return { dialog: await screen.findByRole('dialog', { name: copy.details.title }), user };
}

beforeEach(() => {
  mocks.permissions = ['PackageRequests.Manage', 'Packages.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminPackageRequestsPage: bulk status', () => {
  it('moves the selected requests and says how many could not move', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];

    serveList([item(), item({ authorName: 'منى', id: 8 })]);
    server.use(
      http.post(`${BASE}/package-requests/bulk-status`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json({
          failed: [{ code: 'package_request_invalid_transition', id: 8 }],
          updated: 1,
        });
      }),
    );
    renderPage();
    await user.click(await screen.findByLabelText(copy.selectAll));
    await user.selectOptions(screen.getByLabelText(copy.bulk.target), copy.status.Contacted);
    await user.click(screen.getByRole('button', { name: copy.bulk.apply }));

    await waitFor(() => expect(bodies).toEqual([{ ids: [7, 8], status: 'Contacted' }]));
    expect(
      await screen.findByText(copy.bulk.partial.replace('{updated}', '1').replace('{failed}', '1')),
    ).toBeInTheDocument();
  });

  it('shows no bulk bar until a row is selected', async () => {
    const user = userEvent.setup();

    serveList([item()]);
    renderPage();
    await screen.findByText(AUTHOR);

    expect(screen.queryByRole('group', { name: copy.bulk.label })).not.toBeInTheDocument();

    await user.click(screen.getByLabelText(`${copy.selectRow}: ${AUTHOR}`));

    expect(screen.getByRole('group', { name: copy.bulk.label })).toBeInTheDocument();
  });
});

describe('AdminPackageRequestsPage: the list', () => {
  it('lists the requests with type, date and status, and the counts from the API', async () => {
    serveList([item(), item({ authorName: 'منى', id: 8, status: 'Accepted' })]);
    renderPage();

    expect(await screen.findByText(AUTHOR)).toBeInTheDocument();
    expect(screen.getAllByText('رواية').length).toBeGreaterThan(0);
    expect(screen.getAllByText(copy.status.New, { selector: 'span' })).toHaveLength(1);
    expect(screen.getAllByText(copy.status.Accepted, { selector: 'span' })).toHaveLength(1);
    expect(await screen.findByText('5')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.queryAllByText(copy.kpiUnavailable)).toHaveLength(0);
    expect(screen.getByRole('link', { name: copy.subNav.packages })).toHaveAttribute(
      'href',
      '/admin/packages',
    );
  });

  it('sends status, package, dates, search and page from the URL', async () => {
    let query = '';

    mocks.search = 'status=Contacted&packageId=10&from=2026-10-01&to=2026-10-31&q=سلمى&page=2';
    server.use(
      http.get(`${BASE}/package-requests`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([item()]));
      }),
      http.get(`${BASE}/packages`, () => HttpResponse.json(page([]))),
    );
    renderPage();
    await screen.findByText(AUTHOR);

    const params = new URLSearchParams(query);

    expect(params.get('status')).toBe('Contacted');
    expect(params.get('packageId')).toBe('10');
    expect(params.get('from')).toBe('2026-10-01');
    expect(params.get('to')).toBe('2026-10-31');
    expect(params.get('q')).toBe('سلمى');
    expect(params.get('page')).toBe('2');
  });

  it('writes the status and package filters to the URL', async () => {
    const user = userEvent.setup();

    serveList([item()]);
    renderPage();
    await screen.findByText(AUTHOR);
    await user.selectOptions(screen.getByLabelText(copy.filterStatus), 'Rejected');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('status=Rejected');

    await user.selectOptions(await screen.findByLabelText(copy.filterPackage), '10');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('packageId=10');
  });

  it('shows the empty state, and the error state with a retry', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/packages`, () => HttpResponse.json(page([]))),
      http.get(`${BASE}/package-requests`, () => problem(500, 'server_error'), { once: true }),
      http.get(`${BASE}/package-requests`, () => HttpResponse.json(page([]))),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
  });

  it('shows the forbidden screen without PackageRequests.Manage', async () => {
    mocks.permissions = ['Orders.View'];
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    serveList([item()]);

    const { container } = renderPage();

    await screen.findByText(AUTHOR);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AdminPackageRequestsPage: the details and the status', () => {
  it('shows every field of the request', async () => {
    const { dialog } = await openDetails('New');

    expect(await within(dialog).findByText('قصة عن القاهرة القديمة.')).toBeInTheDocument();
    expect(within(dialog).getByText('ليالي القاهرة')).toBeInTheDocument();
    expect(within(dialog).getByText(EMAIL)).toBeInTheDocument();
    expect(within(dialog).getByText(PHONE)).toBeInTheDocument();
    expect(within(dialog).getByText('ملاحظة من المؤلفة')).toBeInTheDocument();
    expect(within(dialog).getByText('الباقة الذهبية')).toBeInTheDocument();
  });

  it.each([
    ['New', ['Contacted', 'Rejected']],
    ['Contacted', ['Accepted', 'Rejected']],
    ['Accepted', ['Completed']],
    ['Rejected', []],
    ['Completed', []],
  ] as const)('shows only the allowed moves from %s', async (status, allowed) => {
    const { dialog } = await openDetails(status);

    await within(dialog).findByText('قصة عن القاهرة القديمة.');

    const all = ['Contacted', 'Accepted', 'Rejected', 'Completed'] as const;

    for (const target of all) {
      const button = within(dialog).queryByRole('button', {
        name: copy.transition.to[target],
      });

      if ((allowed as readonly string[]).includes(target)) expect(button).not.toBeNull();
      else expect(button).toBeNull();
    }

    if (allowed.length === 0) {
      expect(within(dialog).getByText(copy.transition.none)).toBeInTheDocument();
    }
  });

  it.each([
    ['New', 'Contacted'],
    ['New', 'Rejected'],
    ['Contacted', 'Accepted'],
    ['Contacted', 'Rejected'],
    ['Accepted', 'Completed'],
  ] as const)('asks, then sends %s -> %s', async (from, to) => {
    let body: unknown = null;

    const { dialog, user } = await openDetails(from);

    server.use(
      http.patch(`${BASE}/package-requests/7/status`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    await user.click(await within(dialog).findByRole('button', { name: copy.transition.to[to] }));

    expect(body).toBeNull();

    const confirm = await screen.findByRole('alertdialog', { name: copy.transition.title });

    await user.click(within(confirm).getByRole('button', { name: copy.transition.confirm }));

    await waitFor(() => expect(body).toEqual({ status: to }));
    expect(await screen.findByText(copy.transition.done)).toBeInTheDocument();
  });

  it('answers 422 package_request_invalid_transition with its own Arabic text', async () => {
    const { dialog, user } = await openDetails('New');

    server.use(
      http.patch(`${BASE}/package-requests/7/status`, () =>
        problem(422, 'package_request_invalid_transition'),
      ),
    );
    await user.click(
      await within(dialog).findByRole('button', { name: copy.transition.to.Contacted }),
    );

    const confirm = await screen.findByRole('alertdialog', { name: copy.transition.title });

    await user.click(within(confirm).getByRole('button', { name: copy.transition.confirm }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.package_request_invalid_transition),
    ).toBeInTheDocument();
  });
});

describe('AdminPackageRequestsPage: notes and the manuscript', () => {
  it('saves the internal notes and sends null for empty ones', async () => {
    const bodies: unknown[] = [];

    const { dialog, user } = await openDetails('New', { adminNotes: 'اتصلت بها' });

    server.use(
      http.patch(`${BASE}/package-requests/7/notes`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );

    const box = await within(dialog).findByLabelText(copy.notes.label);

    expect(box).toHaveValue('اتصلت بها');
    await user.clear(box);
    await user.type(box, 'تم الاتفاق');
    await user.click(within(dialog).getByRole('button', { name: copy.notes.save }));

    await waitFor(() => expect(bodies).toEqual([{ notes: 'تم الاتفاق' }]));
    expect(await screen.findByText(copy.notes.saved)).toBeInTheDocument();

    await user.clear(await within(dialog).findByLabelText(copy.notes.label));
    await user.click(within(dialog).getByRole('button', { name: copy.notes.save }));

    await waitFor(() => expect(bodies).toEqual([{ notes: 'تم الاتفاق' }, { notes: null }]));
  });

  it('emails a reply to the author and empties the box', async () => {
    const bodies: unknown[] = [];

    const { dialog, user } = await openDetails('New');

    server.use(
      http.post(`${BASE}/package-requests/7/reply`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );

    const box = await within(dialog).findByLabelText(copy.reply.label);

    await user.type(box, 'شكراً لتواصلك');
    await user.click(within(dialog).getByRole('button', { name: copy.reply.send }));

    await waitFor(() => expect(bodies).toEqual([{ message: 'شكراً لتواصلك' }]));
    expect(await screen.findByText(copy.reply.sent)).toBeInTheDocument();
    expect(box).toHaveValue('');
  });

  it('does not send an empty reply', async () => {
    const { dialog } = await openDetails('New');

    expect(await within(dialog).findByRole('button', { name: copy.reply.send })).toBeDisabled();
  });

  it('blocks notes longer than 1000 characters', async () => {
    const { dialog, user } = await openDetails('New');
    const box = await within(dialog).findByLabelText(copy.notes.label);

    await user.click(box);
    await user.paste('ا'.repeat(1001));

    expect(within(dialog).getByRole('button', { name: copy.notes.save })).toBeDisabled();
    expect(
      within(dialog).getByText(copy.notes.tooLong.replace('{max}', '1000')),
    ).toBeInTheDocument();
  });

  it('opens the manuscript through a signed link and keeps no trace of it', async () => {
    const SIGNED = 'https://files.example.test/m/abc?signature=SECRET123';
    const tab = { close: vi.fn(), location: { href: '' }, opener: {} };
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
      vi.spyOn(console, method).mockImplementation(() => undefined),
    );

    vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);

    const { dialog, user } = await openDetails('New');

    server.use(
      http.get(`${BASE}/package-requests/7/file`, () =>
        HttpResponse.json({ expiresAt: '2026-10-11T10:05:00Z', url: SIGNED }),
      ),
    );
    await user.click(await within(dialog).findByRole('button', { name: copy.file.open }));

    await waitFor(() => expect(tab.location.href).toBe(SIGNED));
    expect(tab.opener).toBeNull();
    expect(document.body.innerHTML).not.toContain('SECRET123');

    const logged = JSON.stringify(spies.flatMap((spy) => spy.mock.calls));

    for (const secret of [SIGNED, AUTHOR, EMAIL, PHONE]) expect(logged).not.toContain(secret);
  });

  it('says so when the browser blocks the tab, and when there is no file', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);

    const { dialog, user } = await openDetails('New');

    await user.click(await within(dialog).findByRole('button', { name: copy.file.open }));

    expect(await within(dialog).findByText(copy.file.blocked)).toBeInTheDocument();
  });

  it('shows no open button when the request has no file', async () => {
    const { dialog } = await openDetails('New', { hasFile: false });

    expect(await within(dialog).findByText(copy.file.none)).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: copy.file.open })).toBeNull();
  });
});
