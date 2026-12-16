import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminAlertsPage } from './alerts-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[], search: '' }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/alerts',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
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

const copy = messages.admin.alertsPage;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };

const OPEN_ALERT = {
  createdAt: '2026-12-01T10:00:00Z',
  id: 7,
  message: 'المبلغ المحوّل أقل من إجمالي الطلب',
  orderId: '11111111-1111-1111-1111-111111111111',
  orderNumber: 'ORD-1042',
  raisedBy: 3,
  raisedByName: 'منى السيد',
  resolutionNote: null,
  resolvedAt: null,
  resolvedBy: null,
  status: 'Open',
  type: 'PaymentMismatch',
};

const RESOLVED_ALERT = {
  ...OPEN_ALERT,
  id: 8,
  message: 'العميل طلب تغيير العنوان',
  orderNumber: 'ORD-1043',
  raisedByName: 'كريم حسن',
  resolutionNote: 'تم التواصل مع العميل',
  resolvedAt: '2026-12-02T10:00:00Z',
  resolvedBy: 1,
  status: 'Resolved',
  type: 'CustomerIssue',
};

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
      <AdminAlertsPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Alerts.View', 'Alerts.Resolve'];
  mocks.search = '';
});

describe('AdminAlertsPage', () => {
  it('lists open alerts with the type label, the order number and the sender', async () => {
    let requested = '';
    server.use(
      http.get(`${BASE}/admin/alerts`, ({ request }) => {
        requested = new URL(request.url).searchParams.get('status') ?? '';
        return HttpResponse.json(page([OPEN_ALERT]));
      }),
    );
    renderPage();

    expect(await screen.findByText(OPEN_ALERT.message)).toBeInTheDocument();
    expect(
      within(screen.getByRole('table')).getByText(copy.types.PaymentMismatch),
    ).toBeInTheDocument();
    expect(screen.getByText('ORD-1042')).toBeInTheDocument();
    expect(screen.getByText('منى السيد')).toBeInTheDocument();
    expect(requested).toBe('Open');
    expect(screen.getByRole('link', { name: copy.openOrder })).toHaveAttribute(
      'href',
      '/admin/orders/11111111-1111-1111-1111-111111111111',
    );
  });

  it('asks for Resolved alerts from the URL and shows the resolution note without a resolve button', async () => {
    mocks.search = 'status=Resolved';
    let requested = '';
    server.use(
      http.get(`${BASE}/admin/alerts`, ({ request }) => {
        requested = new URL(request.url).searchParams.get('status') ?? '';
        return HttpResponse.json(page([RESOLVED_ALERT]));
      }),
    );
    renderPage();

    expect(await screen.findByText(RESOLVED_ALERT.message)).toBeInTheDocument();
    expect(requested).toBe('Resolved');
    expect(
      screen.getByText(copy.resolutionNote.replace('{note}', 'تم التواصل مع العميل')),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: copy.resolve })).not.toBeInTheDocument();
  });

  it('sends the search text and the type from the URL and shows the no-results state', async () => {
    mocks.search = 'q=1042&type=CustomerIssue';
    const seen: Record<string, string | null> = {};
    server.use(
      http.get(`${BASE}/admin/alerts`, ({ request }) => {
        const url = new URL(request.url);

        seen.q = url.searchParams.get('q');
        seen.type = url.searchParams.get('type');
        seen.status = url.searchParams.get('status');

        return HttpResponse.json(page([]));
      }),
    );
    renderPage();

    await waitFor(() => expect(seen.q).toBe('1042'));
    expect(seen).toEqual({ q: '1042', status: 'Open', type: 'CustomerIssue' });
    expect(screen.getByRole('searchbox', { name: copy.search })).toHaveValue('1042');
    expect(screen.getByRole('combobox', { name: copy.typeFilter })).toHaveValue('CustomerIssue');
    expect(screen.queryByText(copy.soon)).not.toBeInTheDocument();
  });

  it('ignores an unknown type in the URL', async () => {
    mocks.search = 'type=Bogus';
    let type: string | null = 'unset';
    server.use(
      http.get(`${BASE}/admin/alerts`, ({ request }) => {
        type = new URL(request.url).searchParams.get('type');

        return HttpResponse.json(page([OPEN_ALERT]));
      }),
    );
    renderPage();

    expect(await screen.findByText(OPEN_ALERT.message)).toBeInTheDocument();
    expect(type).toBeNull();
  });

  it('requires a note, sends it with PATCH and reloads the list', async () => {
    const user = userEvent.setup();
    let body: unknown = null;
    let calls = 0;
    server.use(
      http.get(`${BASE}/admin/alerts`, () => {
        calls += 1;
        return HttpResponse.json(page(calls === 1 ? [OPEN_ALERT] : []));
      }),
      http.patch(`${BASE}/admin/alerts/7/resolve`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ ...OPEN_ALERT, ...RESOLVED_ALERT, id: 7 });
      }),
    );
    renderPage();

    await user.click(await screen.findByRole('button', { name: copy.resolve }));
    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: copy.dialog.action });
    expect(confirm).toBeDisabled();

    await user.type(within(dialog).getByRole('textbox'), 'تم مراجعة الإيصال');
    await user.click(confirm);

    await waitFor(() => expect(body).toEqual({ resolutionNote: 'تم مراجعة الإيصال' }));
    expect(await screen.findByText(copy.resolved)).toBeInTheDocument();
    await waitFor(() => expect(calls).toBe(2));
    expect(screen.queryByText(OPEN_ALERT.message)).not.toBeInTheDocument();
  });

  it('shows the already-resolved message and reloads when the alert was closed by someone else', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${BASE}/admin/alerts`, () => HttpResponse.json(page([OPEN_ALERT]))),
      http.patch(`${BASE}/admin/alerts/7/resolve`, () =>
        HttpResponse.json(
          { code: 'alert_already_resolved', status: 422, title: 'x' },
          { headers: PROBLEM, status: 422 },
        ),
      ),
    );
    renderPage();

    await user.click(await screen.findByRole('button', { name: copy.resolve }));
    const dialog = await screen.findByRole('alertdialog');
    await user.type(within(dialog).getByRole('textbox'), 'تم');
    await user.click(within(dialog).getByRole('button', { name: copy.dialog.action }));

    expect(
      await screen.findByText(messages.apiErrors.codes.alert_already_resolved),
    ).toBeInTheDocument();
  });

  it('shows the not-found message for a 404', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${BASE}/admin/alerts`, () => HttpResponse.json(page([OPEN_ALERT]))),
      http.patch(`${BASE}/admin/alerts/7/resolve`, () =>
        HttpResponse.json(
          { code: 'alert_not_found', status: 404, title: 'x' },
          { headers: PROBLEM, status: 404 },
        ),
      ),
    );
    renderPage();

    await user.click(await screen.findByRole('button', { name: copy.resolve }));
    const dialog = await screen.findByRole('alertdialog');
    await user.type(within(dialog).getByRole('textbox'), 'تم');
    await user.click(within(dialog).getByRole('button', { name: copy.dialog.action }));

    expect(await screen.findByText(messages.apiErrors.codes.alert_not_found)).toBeInTheDocument();
  });

  it('hides the resolve button without Alerts.Resolve', async () => {
    mocks.permissions = ['Alerts.View'];
    server.use(http.get(`${BASE}/admin/alerts`, () => HttpResponse.json(page([OPEN_ALERT]))));
    renderPage();

    expect(await screen.findByText(OPEN_ALERT.message)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: copy.resolve })).not.toBeInTheDocument();
  });

  it('does not call the API without Alerts.View', async () => {
    mocks.permissions = [];
    let hasCalled = false;
    server.use(
      http.get(`${BASE}/admin/alerts`, () => {
        hasCalled = true;
        return HttpResponse.json(page([]));
      }),
    );
    renderPage();

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(hasCalled).toBe(false);
    expect(screen.queryByText(copy.title)).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    server.use(http.get(`${BASE}/admin/alerts`, () => HttpResponse.json(page([OPEN_ALERT]))));
    const { container } = renderPage();

    await screen.findByText(OPEN_ALERT.message);
    expect(await axe(container)).toHaveNoViolations();
  });
});
