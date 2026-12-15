import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminReservationsPage } from './admin-reservations-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/reservations',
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

const copy = messages.admin.reservationsPage;
const BASE = 'http://localhost/api/v1';

function reservation(over: Record<string, unknown> = {}) {
  return {
    bookId: 9,
    authorNames: ['منى سالم'],
    bookTitle: 'ظلال الحكاية',
    createdAt: '2026-10-01T10:00:00Z',
    customerEmail: 'ahmed@example.test',
    customerId: 3,
    customerName: 'أحمد علي',
    expiresAt: '2026-10-04T10:00:00Z',
    id: 7,
    quantity: 2,
    status: 'Active',
    ...over,
  };
}

function page(items: unknown[]) {
  return {
    hasNextPage: false,
    items,
    page: 1,
    pageSize: 20,
    totalCount: items.length,
    totalPages: 1,
  };
}

function book() {
  return { id: 9, title: 'ظلال الحكاية' };
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminReservationsPage subNav={null} />
    </ToastProvider>,
  );
}

function useList(items: unknown[]) {
  server.use(
    http.get(`${BASE}/admin/reservations`, () => HttpResponse.json(page(items))),
    http.get(`${BASE}/admin/books/options`, () => HttpResponse.json(page([book()]))),
  );
}

beforeEach(() => {
  mocks.permissions = ['Reservations.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
});

describe('AdminReservationsPage', () => {
  it('lists the reservations with the status chip and the expiry the API sent', async () => {
    useList([reservation(), reservation({ id: 8, status: 'Expired' })]);
    renderPage();

    expect(await screen.findAllByText('ahmed@example.test')).toHaveLength(2);
    expect(screen.getByText(copy.status.Active, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText(copy.status.Expired, { selector: 'span' })).toBeInTheDocument();
  });

  it('shows the customer name with the e-mail under it, and the authors under the title', async () => {
    useList([reservation()]);
    renderPage();

    expect(await screen.findByText('أحمد علي')).toBeInTheDocument();
    expect(screen.getByText('ahmed@example.test')).toBeInTheDocument();
    expect(screen.getByText('منى سالم')).toBeInTheDocument();
  });

  it('sends the search text from the URL as q', async () => {
    let query = '';

    mocks.search = 'q=أحمد';
    server.use(
      http.get(`${BASE}/admin/reservations`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([reservation()]));
      }),
      http.get(`${BASE}/admin/books/options`, () => HttpResponse.json(page([book()]))),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');

    expect(screen.getByLabelText(copy.searchLabel)).toBeEnabled();
    expect(decodeURIComponent(query)).toContain('q=أحمد');
  });

  it('edits an active reservation: quantity and duration go to PUT', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    useList([reservation()]);
    server.use(
      http.put(`${BASE}/admin/reservations/7`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json(reservation({ quantity: 3 }));
      }),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');

    await user.click(screen.getByRole('button', { name: `${copy.edit}: ظلال الحكاية` }));

    const dialog = await screen.findByRole('dialog');
    const quantity = within(dialog).getByLabelText(copy.fields.quantity);

    // The saved period is shown: the current expiry date (the API stores no day count).
    expect(
      within(dialog).getByText(new RegExp(copy.editDialog.currentExpiry.split('{date}')[0]!)),
    ).toBeInTheDocument();
    await user.clear(quantity);
    await user.type(quantity, '3');
    await user.type(within(dialog).getByLabelText(copy.fields.days), '10');
    await user.click(within(dialog).getByRole('button', { name: copy.editDialog.save }));

    await waitFor(() => expect(body).toEqual({ durationDays: 10, quantity: 3 }));
    expect(await screen.findByText(copy.updated)).toBeInTheDocument();
  });

  it('refuses a quantity or duration outside the range before sending', async () => {
    const user = userEvent.setup();
    let calls = 0;

    useList([reservation()]);
    server.use(
      http.put(`${BASE}/admin/reservations/7`, () => {
        calls += 1;

        return HttpResponse.json(reservation());
      }),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.click(screen.getByRole('button', { name: `${copy.edit}: ظلال الحكاية` }));

    const dialog = await screen.findByRole('dialog');
    const quantity = within(dialog).getByLabelText(copy.fields.quantity);

    await user.clear(quantity);
    await user.type(quantity, '1001');
    await user.type(within(dialog).getByLabelText(copy.fields.days), '366');
    await user.click(within(dialog).getByRole('button', { name: copy.editDialog.save }));

    expect(await within(dialog).findByText(copy.errors.quantity)).toBeInTheDocument();
    expect(within(dialog).getByText(copy.errors.days)).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it.each([
    [404, 'reservation_not_found', messages.apiErrors.adminCodes.reservation_not_found],
    [422, 'reservation_not_active', messages.apiErrors.adminCodes.reservation_not_active],
  ])('shows the Arabic message of %s %s in the edit dialog', async (status, code, text) => {
    const user = userEvent.setup();

    useList([reservation()]);
    server.use(
      http.put(`${BASE}/admin/reservations/7`, () =>
        HttpResponse.json(
          { code, status, title: 'x', type: 'about:blank' },
          { headers: { 'Content-Type': 'application/problem+json' }, status },
        ),
      ),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.click(screen.getByRole('button', { name: `${copy.edit}: ظلال الحكاية` }));

    const dialog = await screen.findByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: copy.editDialog.save }));

    expect(await within(dialog).findByText(text)).toBeInTheDocument();
  });

  it('names the available copies on 409 stock_insufficient', async () => {
    const user = userEvent.setup();

    useList([reservation()]);
    server.use(
      http.put(`${BASE}/admin/reservations/7`, () =>
        HttpResponse.json(
          {
            availableQuantity: 4,
            code: 'stock_insufficient',
            status: 409,
            title: 'x',
            type: 'about:blank',
          },
          { headers: { 'Content-Type': 'application/problem+json' }, status: 409 },
        ),
      ),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');
    await user.click(screen.getByRole('button', { name: `${copy.edit}: ظلال الحكاية` }));

    const dialog = await screen.findByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: copy.editDialog.save }));

    expect(
      await within(dialog).findByText(copy.errors.insufficient.replace('{available}', '4')),
    ).toBeInTheDocument();
  });

  it('does not let a non-active reservation be edited', async () => {
    useList([reservation({ status: 'Fulfilled' })]);
    renderPage();
    await screen.findByText('ahmed@example.test');

    expect(screen.getByRole('button', { name: `${copy.edit}: ظلال الحكاية` })).toBeDisabled();
  });

  it('sends the page from the URL', async () => {
    let query = '';

    mocks.search = 'page=2';
    server.use(
      http.get(`${BASE}/admin/reservations`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([reservation()]));
      }),
      http.get(`${BASE}/admin/books/options`, () => HttpResponse.json(page([book()]))),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');

    expect(query).toContain('page=2');
  });

  it('fulfils and cancels after the confirmation', async () => {
    const user = userEvent.setup();
    const calls: string[] = [];

    useList([reservation()]);
    server.use(
      http.post(`${BASE}/admin/reservations/7/fulfill`, () => {
        calls.push('fulfill');

        return HttpResponse.json(reservation({ status: 'Fulfilled' }));
      }),
      http.post(`${BASE}/admin/reservations/7/cancel`, () => {
        calls.push('cancel');

        return HttpResponse.json(reservation({ status: 'Cancelled' }));
      }),
    );
    renderPage();
    await screen.findByText('ahmed@example.test');

    await user.click(screen.getByRole('button', { name: `${copy.fulfill}: ظلال الحكاية` }));
    expect(calls).toEqual([]);
    await user.click(await screen.findByRole('button', { name: copy.fulfillConfirm }));
    await waitFor(() => expect(calls).toEqual(['fulfill']));

    // The list reloads after the fulfil, so wait for the row to come back.
    await user.click(await screen.findByRole('button', { name: `${copy.cancel}: ظلال الحكاية` }));
    await user.click(await screen.findByRole('button', { name: copy.cancelConfirm }));
    await waitFor(() => expect(calls).toEqual(['fulfill', 'cancel']));
  });

  it('checks the form and then creates the reservation', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    useList([]);
    server.use(
      http.post(`${BASE}/admin/reservations`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json(reservation(), { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText(messages.admin.table.emptyTitle);

    await user.click(screen.getByRole('button', { name: copy.submit }));
    expect(await screen.findByText(copy.errors.book)).toBeInTheDocument();
    expect(screen.getByText(copy.errors.email)).toBeInTheDocument();
    expect(body).toBeNull();

    const select = screen.getByLabelText(copy.fields.book);

    await waitFor(() => expect(within(select).getAllByRole('option').length).toBeGreaterThan(1));
    await user.selectOptions(select, 'ظلال الحكاية');
    await user.type(screen.getByLabelText(copy.fields.customer), 'ahmed@example.test');
    await user.type(screen.getByLabelText(copy.fields.days), '14');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() =>
      expect(body).toEqual({
        bookId: 9,
        customerEmail: 'ahmed@example.test',
        durationDays: 14,
        quantity: 1,
      }),
    );
    expect(await screen.findByText(copy.created)).toBeInTheDocument();
  });

  it('shows the API message when the create is refused', async () => {
    const user = userEvent.setup();

    useList([]);
    server.use(
      http.post(`${BASE}/admin/reservations`, () =>
        HttpResponse.json(
          { code: 'insufficient_stock', status: 422, title: 'x', type: 'about:blank' },
          { headers: { 'Content-Type': 'application/problem+json' }, status: 422 },
        ),
      ),
    );
    renderPage();
    await screen.findByText(messages.admin.table.emptyTitle);
    const select = screen.getByLabelText(copy.fields.book);

    await waitFor(() => expect(within(select).getAllByRole('option').length).toBeGreaterThan(1));
    await user.selectOptions(select, 'ظلال الحكاية');
    await user.type(screen.getByLabelText(copy.fields.customer), 'ahmed@example.test');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('shows the error state and retries', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/reservations`, () => {
        calls += 1;

        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(page([]));
      }),
      http.get(`${BASE}/admin/books/options`, () => HttpResponse.json(page([book()]))),
    );
    renderPage();

    await user.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
  });

  it('shows the forbidden screen without the permission', async () => {
    mocks.permissions = [];
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    useList([reservation()]);

    const { container } = renderPage();

    await screen.findByText('ahmed@example.test');

    expect(await axe(container)).toHaveNoViolations();
  });
});
