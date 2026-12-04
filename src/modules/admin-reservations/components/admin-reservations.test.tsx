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
    bookTitle: 'ظلال الحكاية',
    createdAt: '2026-10-01T10:00:00Z',
    customerEmail: 'ahmed@example.test',
    customerId: 3,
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
  return {
    coverImageUrl: null,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: 0,
    id: 9,
    internalCode: 'B-9',
    isDeleted: false,
    isFeatured: false,
    isNew: false,
    isbn: null,
    lowStockThreshold: 3,
    price: 150,
    slug: 'b9',
    status: 'Published',
    stockQuantity: 10,
    title: 'ظلال الحكاية',
  };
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
    http.get(`${BASE}/admin/books`, () => HttpResponse.json(page([book()]))),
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

  it('keeps the edit button and the duration field inert', async () => {
    useList([reservation()]);
    renderPage();
    await screen.findByText('ahmed@example.test');

    expect(screen.getByRole('button', { name: `${copy.edit}: ظلال الحكاية` })).toBeDisabled();
    expect(screen.getByLabelText(copy.fields.days)).toBeDisabled();
  });

  it('sends the page from the URL', async () => {
    let query = '';

    mocks.search = 'page=2';
    server.use(
      http.get(`${BASE}/admin/reservations`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([reservation()]));
      }),
      http.get(`${BASE}/admin/books`, () => HttpResponse.json(page([book()]))),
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

    await user.click(screen.getByRole('button', { name: `${copy.cancel}: ظلال الحكاية` }));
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
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() =>
      expect(body).toEqual({ bookId: 9, customerEmail: 'ahmed@example.test', quantity: 1 }),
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
      http.get(`${BASE}/admin/books`, () => HttpResponse.json(page([book()]))),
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
