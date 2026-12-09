import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminNewsletterPage } from './admin-newsletter-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/newsletter',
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
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.newsletterPage;
const BASE = 'http://localhost/api/v1';

function subscriber(over: Record<string, unknown> = {}) {
  return {
    email: 'ahmed@example.test',
    id: 1,
    isActive: true,
    subscribedAt: '2026-10-12T10:00:00Z',
    unsubscribedAt: null,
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

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminNewsletterPage subNav={null} />
    </ToastProvider>,
  );
}

const downloads: string[] = [];

beforeEach(() => {
  mocks.permissions = ['Subscribers.View'];
  mocks.replace.mockReset();
  mocks.search = '';
  downloads.length = 0;
  server.use(
    http.get(`${BASE}/admin/subscribers/stats`, () =>
      HttpResponse.json({ active: 40, newLast30Days: 6, total: 52, unsubscribed: 12 }),
    ),
  );
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: vi.fn() }),
  );
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    downloads.push(this.download);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminNewsletterPage', () => {
  it("lists the subscribers with the status chip and the frame's inert parts", async () => {
    server.use(
      http.get(`${BASE}/admin/subscribers`, () =>
        HttpResponse.json(
          page([subscriber(), subscriber({ email: 'b@example.test', id: 2, isActive: false })]),
        ),
      ),
    );
    renderPage();

    expect(await screen.findByText('ahmed@example.test')).toBeInTheDocument();
    expect(screen.getByText(copy.status.Active, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText(copy.status.Unsubscribed, { selector: 'span' })).toBeInTheDocument();
    // The cards come from GET /admin/subscribers/stats.
    expect(await screen.findByText('40')).toBeInTheDocument();
    expect(screen.queryByText(copy.kpiUnavailable)).not.toBeInTheDocument();
    // Without Users.Manage there is no select box and no delete button.
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: new RegExp(copy.delete) })).not.toBeInTheDocument();
  });

  it('deletes one subscriber after the permanent confirmation (Users.Manage)', async () => {
    const user = userEvent.setup();
    let deleted = '';

    mocks.permissions = ['Subscribers.View', 'Users.Manage'];
    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
      http.delete(`${BASE}/admin/subscribers/:id`, ({ params }) => {
        deleted = String(params.id);

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await user.click(
      await screen.findByRole('button', { name: `${copy.delete}: ahmed@example.test` }),
    );

    const dialog = await screen.findByRole('alertdialog');

    expect(within(dialog).getByText(copy.removeBody)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: copy.removeConfirm }));

    await waitFor(() => expect(deleted).toBe('1'));
  });

  it('keeps the dialog open with an alert when the subscriber is already gone (404)', async () => {
    const user = userEvent.setup();

    mocks.permissions = ['Subscribers.View', 'Users.Manage'];
    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
      http.delete(`${BASE}/admin/subscribers/:id`, () =>
        HttpResponse.json(
          { code: 'subscriber_not_found', status: 404, title: 'x', type: 'about:blank' },
          { headers: { 'Content-Type': 'application/problem+json' }, status: 404 },
        ),
      ),
    );
    renderPage();

    await user.click(
      await screen.findByRole('button', { name: `${copy.delete}: ahmed@example.test` }),
    );

    const dialog = await screen.findByRole('alertdialog');

    await user.click(within(dialog).getByRole('button', { name: copy.removeConfirm }));

    // The dialog stays open and says the call failed (the shared confirm dialog's own message).
    expect(await within(dialog).findByRole('alert')).toBeInTheDocument();
  });

  it('deletes the selected subscribers in one bulk call', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    mocks.permissions = ['Subscribers.View', 'Users.Manage'];
    server.use(
      http.get(`${BASE}/admin/subscribers`, () =>
        HttpResponse.json(page([subscriber(), subscriber({ email: 'b@example.test', id: 2 })])),
      ),
      http.post(`${BASE}/admin/subscribers/bulk-delete`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json({ deleted: 2 });
      }),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');

    await user.click(screen.getByRole('checkbox', { name: copy.selectAll }));
    await user.click(screen.getByRole('button', { name: /حذف المحدد/ }));

    const dialog = await screen.findByRole('alertdialog');

    await user.click(within(dialog).getByRole('button', { name: copy.removeConfirm }));

    await waitFor(() => expect(body).toEqual({ ids: [1, 2] }));
  });

  it('sends the status, the search and the page from the URL', async () => {
    let query = '';

    mocks.search = 'status=Active&q=ahmed&page=2';
    server.use(
      http.get(`${BASE}/admin/subscribers`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([subscriber()]));
      }),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');

    expect(query).toContain('status=Active');
    expect(query).toContain('q=ahmed');
    expect(query).toContain('page=2');
  });

  it('writes the chosen status to the URL', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.selectOptions(screen.getByLabelText(copy.filterStatus), copy.status.Unsubscribed);

    expect(mocks.replace).toHaveBeenCalledWith(
      expect.stringContaining('status=Unsubscribed'),
      expect.anything(),
    );
  });

  it('asks before exporting, then downloads the file named by the server', async () => {
    const user = userEvent.setup();
    let exportQuery = '';
    let auth = '';

    mocks.search = 'status=Active';
    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
      http.get(`${BASE}/admin/subscribers/export`, ({ request }) => {
        exportQuery = new URL(request.url).search;
        auth = request.headers.get('authorization') ?? '';

        return new HttpResponse('﻿email\r\nahmed@example.test\r\n', {
          headers: {
            'content-disposition': 'attachment; filename="subscribers-2026-12-05.csv"',
            'content-type': 'text/csv',
          },
        });
      }),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.click(screen.getByRole('button', { name: copy.export }));

    expect(exportQuery).toBe('');
    await user.click(await screen.findByRole('button', { name: copy.exportConfirm }));

    await waitFor(() => expect(downloads).toEqual(['subscribers-2026-12-05.csv']));
    expect(exportQuery).toContain('status=Active');
    expect(exportQuery).not.toContain('page');
    expect(auth).toBe('Bearer token');
    expect(await screen.findByText(copy.exported)).toBeInTheDocument();
  });

  it('falls back to a dated file name without Content-Disposition and never logs addresses', async () => {
    const user = userEvent.setup();
    const logs = [vi.spyOn(console, 'log'), vi.spyOn(console, 'error'), vi.spyOn(console, 'warn')];

    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
      http.get(
        `${BASE}/admin/subscribers/export`,
        () => new HttpResponse('email\r\n', { headers: { 'content-type': 'text/csv' } }),
      ),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.click(screen.getByRole('button', { name: copy.export }));
    await user.click(await screen.findByRole('button', { name: copy.exportConfirm }));

    await waitFor(() => expect(downloads).toHaveLength(1));
    expect(downloads[0]).toMatch(/^subscribers-\d{4}-\d{2}-\d{2}\.csv$/);

    for (const spy of logs) {
      for (const call of spy.mock.calls) expect(JSON.stringify(call)).not.toContain('example.test');
    }
  });

  it('keeps the dialog open with the error when the export fails', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
      http.get(`${BASE}/admin/subscribers/export`, () => new HttpResponse(null, { status: 500 })),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.click(screen.getByRole('button', { name: copy.export }));
    await user.click(await screen.findByRole('button', { name: copy.exportConfirm }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(downloads).toEqual([]);
  });

  it('shows the empty and the error states, and retries', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/subscribers`, () => {
        calls += 1;

        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(page([]));
      }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
  });

  it('shows the forbidden screen without the permission', async () => {
    mocks.permissions = ['Reports.Export'];
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    server.use(
      http.get(`${BASE}/admin/subscribers`, () => HttpResponse.json(page([subscriber()]))),
    );

    const { container } = renderPage();

    await screen.findByText('ahmed@example.test');

    expect(await axe(container)).toHaveNoViolations();
  });
});
