import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminAuditLogPage } from './admin-audit-log-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/audit-log',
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

const copy = messages.admin.auditPage;
const BASE = 'http://localhost/api/v1/admin';
const MASKED = 'a***@gmail.com';

function audit(over: Record<string, unknown> = {}) {
  return {
    action: 'StatusChange',
    createdAt: '2026-10-11T10:00:00Z',
    entity: 'Order',
    entityId: '20397',
    id: 1,
    ip: '10.0.0.7',
    userId: 1,
    userName: 'المالك',
    userRole: 'SuperAdmin',
    ...over,
  };
}

function email(over: Record<string, unknown> = {}) {
  return {
    attempts: 3,
    canRetry: true,
    createdAt: '2026-10-11T10:00:00Z',
    email: MASKED,
    error: 'SMTP timeout',
    id: 5,
    sentAt: null,
    status: 'Failed',
    type: 'OrderConfirmed',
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

function serveAudit(items: unknown[], seen: URL[] = []) {
  server.use(
    http.get(`${BASE}/audit-logs`, ({ request }) => {
      seen.push(new URL(request.url));

      return HttpResponse.json(page(items));
    }),
  );
}

function serveEmails(items: unknown[], seen: URL[] = []) {
  server.use(
    http.get(`${BASE}/notifications-log`, ({ request }) => {
      seen.push(new URL(request.url));

      return HttpResponse.json(page(items));
    }),
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminAuditLogPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Audit.View'];
  mocks.replace.mockReset();
  mocks.search = '';
  server.use(
    http.get(`${BASE}/users`, ({ request }) => {
      const role = new URL(request.url).searchParams.get('role');

      return HttpResponse.json(
        page(role === 'SuperAdmin' ? [{ id: 7, name: 'موظف المراجعة', role }] : []),
      );
    }),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminAuditLogPage: audit details', () => {
  it('opens the old and new values of a row', async () => {
    serveAudit([audit()]);
    server.use(
      http.get(`${BASE}/audit-logs/1`, () =>
        HttpResponse.json({
          ...audit(),
          changes: [
            { field: 'Status', newValue: 'Shipped', oldValue: 'Paid' },
            { field: 'Note', newValue: null, oldValue: 'x' },
          ],
        }),
      ),
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', {
        name: new RegExp(messages.admin.auditPage.audit.detailsFor),
      }),
    );

    const dialog = await screen.findByRole('dialog');

    expect(await within(dialog).findByText('Shipped')).toBeInTheDocument();
    expect(within(dialog).getByText('Paid')).toBeInTheDocument();
    expect(within(dialog).getByText(messages.admin.auditPage.audit.emptyValue)).toBeInTheDocument();
  });

  it('says so when the row is gone (404)', async () => {
    serveAudit([audit()]);
    server.use(http.get(`${BASE}/audit-logs/1`, () => problem(404, 'audit_log_not_found')));
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', {
        name: new RegExp(messages.admin.auditPage.audit.detailsFor),
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.adminCodes.audit_log_not_found,
    );
  });
});

describe('AdminAuditLogPage: the audit log', () => {
  it('lists who did what and when, with no old or new values', async () => {
    serveAudit([
      audit(),
      audit({ action: 'Update', id: 2, ip: null, userName: null, userRole: null }),
    ]);
    renderPage();

    expect(await screen.findByText('المالك')).toBeInTheDocument();
    expect(
      within(screen.getByRole('table')).getByText(copy.actions.StatusChange),
    ).toBeInTheDocument();
    const table = within(screen.getByRole('table'));

    expect(table.getAllByText('Order #20397').length).toBeGreaterThan(0);
    expect(table.getAllByText('10.0.0.7').length).toBeGreaterThan(0);
    expect(table.getAllByText(copy.audit.unknownUser).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: copy.export })).toBeEnabled();
  });

  it('sends the filters of the URL and nothing else', async () => {
    mocks.search = 'entity=Order&action=Update&from=2026-10-01&to=2026-10-31&page=2';

    const seen: URL[] = [];

    serveAudit([audit()], seen);
    renderPage();
    await screen.findByText('المالك');

    const params = seen[0]?.searchParams;

    expect(params?.get('entity')).toBe('Order');
    expect(params?.get('action')).toBe('Update');
    expect(params?.get('from')).toBe('2026-10-01');
    expect(params?.get('to')).toBe('2026-10-31');
    expect(params?.get('page')).toBe('2');
    expect(params?.get('status')).toBeNull();
  });

  it('sends the search text and the chosen staff member as q and userId', async () => {
    mocks.search = 'q=Order&userId=7';

    const seen: URL[] = [];

    serveAudit([audit()], seen);
    renderPage();
    await screen.findByRole('option', { name: 'موظف المراجعة' });

    const params = seen.at(-1)?.searchParams;

    expect(params?.get('q')).toBe('Order');
    expect(params?.get('userId')).toBe('7');
    expect(screen.getByLabelText(copy.filterUser)).toHaveValue('7');
  });

  it('puts the chosen staff member into the URL', async () => {
    serveAudit([audit()]);
    renderPage();
    await screen.findByRole('option', { name: 'موظف المراجعة' });
    await userEvent.selectOptions(screen.getByLabelText(copy.filterUser), '7');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('userId=7');
  });

  it('hides the staff filter when the staff cannot be listed', async () => {
    server.use(http.get(`${BASE}/users`, () => new HttpResponse(null, { status: 403 })));
    serveAudit([audit()]);
    renderPage();
    await screen.findByText('المالك');

    expect(screen.queryByLabelText(copy.filterUser)).toBeNull();
  });

  it('exports the filtered rows after a confirmation and saves the file', async () => {
    mocks.search = 'q=Order&action=Update&page=3';

    const exported: URL[] = [];
    const save = vi.fn();

    serveAudit([audit()]);
    server.use(
      http.get(`${BASE}/audit-logs/export`, ({ request }) => {
        exported.push(new URL(request.url));

        return new HttpResponse('id', {
          headers: {
            'content-disposition': 'attachment; filename="audit-log-2026-12-10.csv"',
            'content-type': 'text/csv',
          },
        });
      }),
    );
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(save);
    renderPage();
    await screen.findByText('المالك');
    await userEvent.click(screen.getByRole('button', { name: copy.export }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.exportConfirm,
      }),
    );

    await waitFor(() => expect(exported).toHaveLength(1));
    expect(exported[0]?.searchParams.get('q')).toBe('Order');
    expect(exported[0]?.searchParams.get('action')).toBe('Update');
    expect(exported[0]?.searchParams.has('page')).toBe(false);
    expect(await screen.findByText(copy.exported)).toBeInTheDocument();
    expect(save).toHaveBeenCalled();
  });

  it('puts the action into the URL', async () => {
    serveAudit([audit()]);
    renderPage();
    await screen.findByText('المالك');
    await userEvent.selectOptions(screen.getByLabelText(copy.filterAction), 'Delete');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('action=Delete');
  });

  it('blocks a range longer than 92 days and says why, without asking the API', async () => {
    const seen: URL[] = [];

    serveAudit([audit()], seen);
    renderPage();
    await screen.findByText('المالك');

    const before = seen.length;

    await userEvent.type(
      screen.getByLabelText(new RegExp(messages.admin.table.dateFrom)),
      '2026-01-01',
    );
    await userEvent.type(
      screen.getByLabelText(new RegExp(messages.admin.table.dateTo)),
      '2026-12-01',
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('92');
    expect(mocks.replace.mock.calls.some(([url]) => String(url).includes('to='))).toBe(false);
    expect(seen.length).toBe(before);
  });

  it('explains it when the API refuses the range anyway (400)', async () => {
    server.use(http.get(`${BASE}/audit-logs`, () => problem(400, 'request_invalid')));
    renderPage();

    expect(await screen.findByText(copy.rangeRejected)).toBeInTheDocument();
  });

  it('shows the empty state and the error state with a retry', async () => {
    serveAudit([]);

    const { unmount } = renderPage();

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
    unmount();
    server.use(http.get(`${BASE}/audit-logs`, () => problem(500, 'server_error')));
    renderPage();

    expect(
      await screen.findByRole('button', { name: messages.admin.table.retry }),
    ).toBeInTheDocument();
  });

  it('shows the forbidden screen without Audit.View', async () => {
    mocks.permissions = ['Orders.View'];
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    serveAudit([audit()]);

    const { container } = renderPage();

    await screen.findByText('المالك');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AdminAuditLogPage: the email log', () => {
  beforeEach(() => {
    mocks.search = 'view=emails';
  });

  it('lists the emails with the address as received and the status filter in the URL', async () => {
    const seen: URL[] = [];

    serveEmails(
      [email(), email({ canRetry: false, id: 6, status: 'Sent', type: 'Welcome' })],
      seen,
    );
    renderPage();

    expect((await screen.findAllByText(MASKED)).length).toBeGreaterThan(0);
    expect(seen[0]?.searchParams.get('status')).toBeNull();
    await userEvent.selectOptions(screen.getByLabelText(copy.filterStatus), 'Failed');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('status=Failed');
    // Only the Failed row the API allows gets the retry button.
    expect(screen.getAllByRole('button', { name: new RegExp(copy.emails.retryFor) })).toHaveLength(
      1,
    );
  });

  it('switches the view through the URL', async () => {
    mocks.search = '';
    serveAudit([audit()]);
    renderPage();
    await screen.findByText('المالك');
    await userEvent.selectOptions(screen.getByLabelText(copy.viewLabel), 'emails');

    expect(mocks.replace.mock.calls.at(-1)?.[0]).toContain('view=emails');
  });

  it('asks first, then queues the retry and says so (202)', async () => {
    let retried = 0;

    serveEmails([email()]);
    server.use(
      http.post(`${BASE}/notifications-log/5/retry`, () => {
        retried += 1;

        return new HttpResponse(null, { status: 202 });
      }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: new RegExp(copy.emails.retryFor) }),
    );

    expect(retried).toBe(0);

    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.emails.retryConfirm,
      }),
    );

    expect(await screen.findByText(copy.emails.queued)).toBeInTheDocument();
    expect(retried).toBe(1);
  });

  it.each([
    [422, 'notification_already_sent'],
    [422, 'notification_not_retryable'],
    [409, 'notification_queue_busy'],
    [404, 'notification_not_found'],
  ])('says %s %s in its own words', async (status, code) => {
    serveEmails([email()]);
    server.use(http.post(`${BASE}/notifications-log/5/retry`, () => problem(status, code)));
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: new RegExp(copy.emails.retryFor) }),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.emails.retryConfirm,
      }),
    );

    const text = messages.apiErrors.adminCodes[code as keyof typeof messages.apiErrors.adminCodes];

    expect(await screen.findByText(text)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('never logs an address or an error text', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
      vi.spyOn(console, method).mockImplementation(() => undefined),
    );

    serveEmails([email()]);
    renderPage();
    await screen.findAllByText(MASKED);

    const logged = JSON.stringify(spies.flatMap((spy) => spy.mock.calls));

    for (const secret of [MASKED, 'SMTP timeout']) expect(logged).not.toContain(secret);
  });

  it('has no axe violations', async () => {
    serveEmails([email()]);

    const { container } = renderPage();

    await screen.findAllByText(MASKED);
    expect(await axe(container)).toHaveNoViolations();
  });
});
