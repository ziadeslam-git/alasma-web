import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { formatMoney } from '@/shared/lib/format';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';

import { AdminBookRequestsPage } from './book-requests-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[], search: '' }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/book-requests',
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
      user: { features: [], id: 1, permissions: mocks.permissions, roles: ['SuperAdmin'] },
    }),
  };
});

const copy = messages.admin.bookRequestsPage;
const BASE = 'http://localhost/api/v1/admin/book-requests';

const PRICE = {
  bookId: 7,
  createdAt: '2026-12-12T10:00:00Z',
  decidedAt: null,
  id: 41,
  kind: 'Price',
  publisherId: 2,
  publisherName: 'دار النيل',
  reason: null,
  staffName: 'عمر',
  staffUserId: 11,
  status: 'Pending',
  title: 'رحلة الحروف',
};

const CREATED = {
  ...PRICE,
  bookId: null,
  id: 42,
  kind: 'Create',
  status: 'Rejected',
  reason: 'الغلاف ناقص',
  title: 'كتاب تاني',
};

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function serve(seen: URL[] = []) {
  server.use(
    http.get(BASE, ({ request }) => {
      seen.push(new URL(request.url));

      return HttpResponse.json({
        hasNextPage: false,
        hasPreviousPage: false,
        items: [PRICE, CREATED],
        page: 1,
        pageSize: 20,
        totalCount: 2,
        totalPages: 1,
      });
    }),
    http.get(`${BASE}/counts`, () => HttpResponse.json({ approved: 3, pending: 1, rejected: 1 })),
    http.get(`${BASE}/41`, () =>
      HttpResponse.json({
        book: { price: 100, discountPercent: 0, title: 'رحلة الحروف' },
        changes: { discountPercent: 0, price: 120, rowVersion: 'AAA' },
        coverImageUrl: null,
        request: PRICE,
      }),
    ),
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminBookRequestsPage />
    </ToastProvider>,
  );
}

async function openPrice() {
  await userEvent.click(await screen.findByRole('button', { name: `${copy.view}: رحلة الحروف` }));

  return screen.findByRole('dialog');
}

beforeEach(() => {
  mocks.permissions = ['Roles.Manage'];
  mocks.search = '';
});

describe('AdminBookRequestsPage', () => {
  it('lists the requests with their kind, staff and status, and the three counts', async () => {
    serve();
    renderPage();

    expect(await screen.findByText('رحلة الحروف')).toBeInTheDocument();
    expect(screen.getAllByText(copy.kind.Price).length).toBeGreaterThan(0);
    expect(screen.getAllByText('عمر').length).toBeGreaterThan(0);
    expect(screen.getAllByText(copy.status.Rejected).length).toBeGreaterThan(1);
    expect(await screen.findByText('3')).toBeInTheDocument();
  });

  it('sends the status and kind filters from the URL', async () => {
    const seen: URL[] = [];

    mocks.search = 'status=Pending&kind=Price&staffUserId=11';
    serve(seen);
    renderPage();
    await screen.findByText('رحلة الحروف');

    expect(seen[0]?.searchParams.get('status')).toBe('Pending');
    expect(seen[0]?.searchParams.get('kind')).toBe('Price');
    expect(seen[0]?.searchParams.get('staffUserId')).toBe('11');
  });

  it('shows each requested value beside the book value now, without the row version', async () => {
    serve();
    renderPage();

    const drawer = await openPrice();
    const table = await within(drawer).findByRole('table');

    expect(within(table).getByRole('rowheader', { name: copy.fields.price })).toBeInTheDocument();
    expect(within(table).queryByText('rowVersion')).toBeNull();
    expect(within(table).getByText(formatMoney(120))).toBeInTheDocument();
  });

  it('approves after a confirmation and says so', async () => {
    let approved = 0;
    let sent: unknown;

    serve();
    server.use(
      http.post(`${BASE}/41/approve`, async ({ request }) => {
        sent = await request.json();
        approved += 1;

        return HttpResponse.json(PRICE);
      }),
    );
    renderPage();

    const drawer = await openPrice();

    await userEvent.click(await within(drawer).findByRole('button', { name: copy.approve }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: copy.approve }),
    );

    await waitFor(() => expect(approved).toBe(1));
    expect(sent).toEqual({});
    expect(await screen.findByText(copy.approved)).toBeInTheDocument();
  });

  it('approves the values the owner edited, keeping the rest of the stored body', async () => {
    let sent: unknown;

    serve();
    server.use(
      http.post(`${BASE}/41/approve`, async ({ request }) => {
        sent = await request.json();

        return HttpResponse.json(PRICE);
      }),
    );
    renderPage();

    const drawer = await openPrice();

    await userEvent.click(
      await within(drawer).findByRole('button', { name: copy.details.editBefore }),
    );

    const price = within(drawer).getByLabelText(
      copy.details.editField.replace('{field}', copy.fields.price),
    );

    await userEvent.clear(price);
    await userEvent.type(price, '99');
    await userEvent.click(within(drawer).getByRole('button', { name: copy.approve }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: copy.approve }),
    );

    await waitFor(() =>
      expect(sent).toEqual({ changes: { discountPercent: 0, price: 99, rowVersion: 'AAA' } }),
    );
  });

  it('does not approve while a number field is not a number', async () => {
    serve();
    renderPage();

    const drawer = await openPrice();

    await userEvent.click(
      await within(drawer).findByRole('button', { name: copy.details.editBefore }),
    );

    const price = within(drawer).getByLabelText(
      copy.details.editField.replace('{field}', copy.fields.price),
    );

    await userEvent.clear(price);
    await userEvent.type(price, 'abc');
    await userEvent.click(within(drawer).getByRole('button', { name: copy.approve }));

    expect(await within(drawer).findByRole('alert')).toHaveTextContent(copy.details.invalidNumber);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('closes and explains a request that was already decided', async () => {
    serve();
    server.use(http.post(`${BASE}/41/approve`, () => problem(409, 'book_request_already_decided')));
    renderPage();

    const drawer = await openPrice();

    await userEvent.click(await within(drawer).findByRole('button', { name: copy.approve }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: copy.approve }),
    );

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.book_request_already_decided),
    ).toBeInTheDocument();
  });

  it('needs a reason to reject and sends it', async () => {
    const bodies: unknown[] = [];

    serve();
    server.use(
      http.post(`${BASE}/41/reject`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json({ ...PRICE, status: 'Rejected' });
      }),
    );
    renderPage();

    const drawer = await openPrice();

    await userEvent.click(await within(drawer).findByRole('button', { name: copy.reject }));

    const modal = await screen.findByRole('dialog', { name: /رفض طلب/ });

    await userEvent.click(within(modal).getByRole('button', { name: copy.rejectDialog.confirm }));
    expect(await within(modal).findByText(copy.rejectDialog.required)).toBeInTheDocument();
    expect(bodies).toHaveLength(0);

    await userEvent.type(within(modal).getByRole('textbox'), 'السعر عالي');
    await userEvent.click(within(modal).getByRole('button', { name: copy.rejectDialog.confirm }));

    await waitFor(() => expect(bodies).toEqual([{ reason: 'السعر عالي' }]));
    expect(await screen.findByText(copy.rejected)).toBeInTheDocument();
  });

  it('is closed to someone without Roles.Manage', () => {
    mocks.permissions = ['Books.Edit'];
    renderPage();

    expect(screen.getByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    serve();

    const { container } = renderPage();

    await screen.findByText('رحلة الحروف');

    expect(await axe(container)).toHaveNoViolations();
  });
});
