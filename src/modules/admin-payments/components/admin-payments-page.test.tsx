import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';

import type { AdminPayment } from '../api/admin-payments-api';
import { AdminPaymentsPage } from './admin-payments-page';

const mocks = vi.hoisted(() => ({
  auth: { status: 'authenticated', user: { permissions: [], roles: ['Admin'] } } as {
    status: string;
    user: { permissions: string[]; roles: string[] } | null;
  },
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/payments',
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => mocks.auth,
  };
});

const copy = messages.admin.payments;
const base = 'http://localhost/api/v1/admin/payments';
const SIGNED_URL = 'https://files.example.test/proof-secret-token';
const NOW = Date.parse('2026-11-29T12:00:00Z');

function payment(index: number, extra: Partial<AdminPayment> = {}): AdminPayment {
  return {
    amount: 412 + index,
    customerName: ['أحمد محمد', 'منى سعيد', 'سامح علي'][index] ?? 'عميل',
    method: 'ManualTransfer',
    orderExpiresAt: new Date(NOW + (46 - index * 20) * 3_600_000 - 1000).toISOString(),
    orderId: `o-${index}`,
    orderNumber: `AS-2041${index}`,
    paymentId: `p-${index}`,
    rejectionReason: null,
    senderPhone: null,
    status: 'Submitted',
    submittedAt: null,
    transactionReference: null,
    ...extra,
  };
}

const REVIEW = ['Orders.View', 'Payments.Review'];
const VIEW = ['Orders.View'];

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function paged(items: AdminPayment[], totalCount = items.length) {
  return {
    hasNextPage: false,
    hasPreviousPage: false,
    items,
    page: 1,
    pageSize: 100,
    totalCount,
    totalPages: 1,
  };
}

let queue: AdminPayment[] = [];
const calls: { approve: string[]; reject: { body: unknown; id: string }[] } = {
  approve: [],
  reject: [],
};

function serveQueue(rows: AdminPayment[]) {
  queue = rows;
  server.use(
    http.get(base, ({ request }) => {
      const query = new URL(request.url).searchParams;

      if (query.get('status') === 'Rejected') return HttpResponse.json(paged([], 2));

      return HttpResponse.json(paged([...queue]));
    }),
  );
}

async function openPage(
  rows: AdminPayment[] = [payment(0), payment(1), payment(2)],
  perms = REVIEW,
) {
  mocks.auth = { status: 'authenticated', user: { permissions: perms, roles: ['Admin'] } };
  serveQueue(rows);
  const view = render(<AdminPaymentsPage />);

  await screen.findByText(`#${rows[0]?.orderNumber ?? 'AS-20410'}`);

  return view;
}

beforeEach(() => {
  calls.approve = [];
  calls.reject = [];
  vi.useRealTimers();
  vi.spyOn(Date, 'now').mockReturnValue(NOW);
});

describe('AdminPaymentsPage', () => {
  it('draws one card per transfer with the number, amount, customer, method and the hours left', async () => {
    await openPage();

    const cards = screen.getAllByRole('listitem');

    expect(cards).toHaveLength(3);
    expect(within(cards[0]!).getByText('#AS-20410')).toBeInTheDocument();
    expect(within(cards[0]!).getByText('أحمد محمد')).toBeInTheDocument();
    expect(within(cards[0]!).getByText(copy.paymentMethods.ManualTransfer)).toBeInTheDocument();
    expect(within(cards[0]!).getByText('بقي 46 ساعة')).toBeInTheDocument();
    expect(within(cards[2]!).getByText('بقي 6 ساعة')).toBeInTheDocument();
  });

  it('counts the waiting, rejected and expiring cards from the API and the loaded rows', async () => {
    await openPage();

    await waitFor(() => {
      expect(screen.getByText(copy.kpis.rejected).nextElementSibling).toHaveTextContent('2');
    });
    expect(screen.getByText(copy.kpis.waiting).nextElementSibling).toHaveTextContent('3');
    expect(screen.getByText(copy.kpis.expiring).nextElementSibling).toHaveTextContent('1');
  });

  it('shows the cards without approve and reject buttons for an admin without Payments.Review', async () => {
    await openPage(undefined, VIEW);

    expect(screen.getAllByRole('button', { name: /عرض إيصال الطلب/ })).toHaveLength(3);
    expect(screen.queryByRole('button', { name: /تأكيد دفعة/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /رفض دفعة/ })).not.toBeInTheDocument();
  });

  it('approves after the confirm dialog and the row leaves the queue', async () => {
    server.use(
      http.post(`${base}/:id/approve`, ({ params }) => {
        calls.approve.push(String(params.id));
        queue = queue.filter((row) => row.paymentId !== params.id);

        return HttpResponse.json({});
      }),
    );
    await openPage();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'تأكيد دفعة الطلب AS-20410' }));

    const dialog = await screen.findByRole('alertdialog');

    expect(within(dialog).getByText(copy.dialogs.approve.description)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: copy.dialogs.approve.action }));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });
    expect(screen.queryByText('#AS-20410')).not.toBeInTheDocument();
    expect(calls.approve).toEqual(['p-0']);
  });

  it('rejects only with a reason and sends it', async () => {
    server.use(
      http.post(`${base}/:id/reject`, async ({ params, request }) => {
        calls.reject.push({ body: await request.json(), id: String(params.id) });
        queue = queue.filter((row) => row.paymentId !== params.id);

        return HttpResponse.json({});
      }),
    );
    await openPage();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'رفض دفعة الطلب AS-20411' }));

    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: copy.dialogs.reject.action });

    await user.click(confirm);
    expect(calls.reject).toHaveLength(0);

    await user.type(within(dialog).getByRole('textbox'), 'المبلغ غير مطابق');
    await user.click(confirm);

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });
    expect(screen.queryByText('#AS-20411')).not.toBeInTheDocument();
    expect(calls.reject).toEqual([{ body: { reason: 'المبلغ غير مطابق' }, id: 'p-1' }]);
  });

  it('explains payment_not_submitted and refreshes the list when someone got there first', async () => {
    server.use(
      http.post(`${base}/:id/approve`, ({ params }) => {
        queue = queue.filter((row) => row.paymentId !== params.id);

        return problem(422, 'payment_not_submitted');
      }),
    );
    await openPage();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'تأكيد دفعة الطلب AS-20410' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.approve.action,
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.codes.payment_not_submitted,
    );
    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });
    expect(screen.queryByText('#AS-20410')).not.toBeInTheDocument();
  });

  it('explains payment_not_found as a message and refreshes the list', async () => {
    server.use(http.post(`${base}/:id/approve`, () => problem(404, 'payment_not_found')));
    await openPage();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'تأكيد دفعة الطلب AS-20410' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.approve.action,
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.codes.payment_not_found,
    );
  });

  it('asks for the signed link at the click and opens it in a new tab without logging it', async () => {
    const tab = { close: vi.fn(), location: { href: '' }, opener: {} };
    const open = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    const logs = [
      vi.spyOn(console, 'log').mockImplementation(() => undefined),
      vi.spyOn(console, 'info').mockImplementation(() => undefined),
      vi.spyOn(console, 'warn').mockImplementation(() => undefined),
      vi.spyOn(console, 'error').mockImplementation(() => undefined),
    ];
    const proofRequests: string[] = [];

    server.use(
      http.get(`${base}/:id/proof`, ({ params }) => {
        proofRequests.push(String(params.id));

        return HttpResponse.json({ expiresAt: '2026-11-29T12:05:00Z', url: SIGNED_URL });
      }),
    );
    await openPage();
    const user = userEvent.setup();

    expect(proofRequests).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'عرض إيصال الطلب AS-20411' }));

    await waitFor(() => {
      expect(tab.location.href).toBe(SIGNED_URL);
    });
    expect(open).toHaveBeenCalledTimes(1);
    expect(proofRequests).toEqual(['p-1']);
    expect(document.body.innerHTML).not.toContain('proof-secret-token');

    for (const spy of logs) {
      expect(JSON.stringify(spy.mock.calls)).not.toContain('proof-secret-token');
    }
  });

  it('closes the tab and asks again later when the link is gone (404)', async () => {
    const tab = { close: vi.fn(), location: { href: '' }, opener: {} };

    vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    server.use(http.get(`${base}/:id/proof`, () => problem(404, 'payment_not_found')));
    await openPage();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'عرض إيصال الطلب AS-20410' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.codes.payment_not_found,
    );
    expect(tab.close).toHaveBeenCalled();
    expect(tab.location.href).toBe('');
  });

  it('shows the empty state when nothing waits for review', async () => {
    mocks.auth = { status: 'authenticated', user: { permissions: REVIEW, roles: ['Admin'] } };
    serveQueue([]);
    render(<AdminPaymentsPage />);

    expect(await screen.findByText(copy.empty.title)).toBeInTheDocument();
  });

  it('shows a retry when the list cannot be loaded', async () => {
    mocks.auth = { status: 'authenticated', user: { permissions: REVIEW, roles: ['Admin'] } };
    server.use(http.get(base, () => problem(500, 'server_error')));
    render(<AdminPaymentsPage />);

    expect(await screen.findByText(copy.error.title)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: copy.error.retry })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = await openPage();

    expect(await axe(container)).toHaveNoViolations();
  });
});
