import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { toRowVersion } from '@/shared/lib/api/admin';
import { ToastProvider } from '@/shared/ui/toast';

import { toCairoDate, valuesToBody, EMPTY_COUPON_VALUES } from '../lib/coupon-form';
import { CouponsPage } from './coupons-page';
import { DiscountsPage } from './discounts-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/coupons',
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

const copy = messages.admin.pricing;
const couponsCopy = copy.coupons;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const ROW_VERSION = 'AAAAAAAAB9E=';
const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

const problem = (status: number, code: string) =>
  HttpResponse.json(
    { code, status, title: 'x', type: 'about:blank' },
    { headers: PROBLEM, status },
  );

function coupon(over: Record<string, unknown> = {}) {
  return {
    code: 'WELCOME10',
    createdAt: '2026-10-01T10:00:00Z',
    discountType: 'Percent',
    discountValue: 10,
    endsAt: '2026-12-31T21:59:59Z',
    id: 5,
    isActive: true,
    isExpired: false,
    maxDiscountAmount: null,
    maxUsesPerUser: 1,
    maxUsesTotal: 500,
    minOrderAmount: 200,
    scope: 'Store',
    startsAt: '2026-10-01T00:00:00Z',
    usedCount: 132,
    ...over,
  };
}

function details(over: Record<string, unknown> = {}) {
  return {
    ...coupon(),
    bookIds: [],
    categoryIds: [],
    ordersCount: 120,
    remainingUses: 368,
    rowVersion: ROW_VERSION,
    totalDiscount: 4500,
    updatedAt: null,
    ...over,
  };
}

function page(items: unknown[]) {
  return { hasNextPage: false, items, page: 1, pageSize: 20, totalCount: items.length };
}

function book(over: Record<string, unknown> = {}) {
  return {
    coverImageUrl: null,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: 20,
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
    ...over,
  };
}

function renderWithToasts(node: React.ReactNode) {
  return render(<ToastProvider label="toasts">{node}</ToastProvider>);
}

beforeEach(() => {
  mocks.permissions = ['Coupons.Manage', 'Books.EditPrice'];
  mocks.replace.mockReset();
  mocks.search = '';
  server.use(
    http.get(`${BASE}/categories`, () =>
      HttpResponse.json([
        {
          bookCount: 3,
          children: [
            { bookCount: 1, children: [], id: 12, imageUrl: null, name: 'تاريخية', slug: 'h' },
          ],
          id: 11,
          imageUrl: null,
          name: 'روايات',
          slug: 'novels',
        },
      ]),
    ),
    http.get(`${BASE}/admin/books/options`, () =>
      HttpResponse.json(page([{ id: 9, title: 'ظلال الحكاية' }])),
    ),
    http.get(`${BASE}/admin/books/9`, () =>
      HttpResponse.json({ ...book(), title: 'ظلال الحكاية' }),
    ),
  );
});

describe('coupon dates', () => {
  it('reads an instant as its Cairo calendar day, whatever the browser zone is', () => {
    // 21:59:59Z on 31 Dec is 23:59:59 in Cairo (UTC+2): still 31 December.
    expect(toCairoDate('2026-12-31T21:59:59Z')).toBe('2026-12-31');
    // 22:30Z on 31 Dec is already 1 January in Cairo.
    expect(toCairoDate('2026-12-31T22:30:00Z')).toBe('2027-01-01');
    expect(toCairoDate(null)).toBe('');
  });

  it('sends a date alone (the API reads it as the Cairo day) and null for an empty box', () => {
    const body = valuesToBody({
      ...EMPTY_COUPON_VALUES,
      code: ' EID ',
      discountValue: '50',
      endsAt: '2026-12-31',
    });

    expect(body.endsAt).toBe('2026-12-31');
    expect(body.startsAt).toBeNull();
    expect(body.code).toBe('EID');
    expect(body.maxUsesTotal).toBeNull();
    expect(body.minOrderAmount).toBeNull();
  });
});

describe('coupons list', () => {
  it('shows the rows with their usage and never sends a status the owner did not pick', async () => {
    let query = '';

    server.use(
      http.get(`${BASE}/admin/coupons`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([coupon()]));
      }),
    );
    renderWithToasts(<CouponsPage />);

    expect((await screen.findAllByText('WELCOME10'))[0]).toBeInTheDocument();
    expect((await screen.findAllByText(/132/))[0]).toBeInTheDocument();
    expect(query).not.toContain('status');
  });

  it('sends the status with the exact enum case', async () => {
    let query = '';

    mocks.search = 'status=Active';
    server.use(
      http.get(`${BASE}/admin/coupons`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([coupon()]));
      }),
    );
    renderWithToasts(<CouponsPage />);
    await screen.findAllByText('WELCOME10');

    expect(query).toContain('status=Active');
  });

  it('never sends a lowercase status from the URL', async () => {
    let query = '';

    mocks.search = 'status=active';
    server.use(
      http.get(`${BASE}/admin/coupons`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([coupon()]));
      }),
    );
    renderWithToasts(<CouponsPage />);
    await screen.findAllByText('WELCOME10');

    expect(query).not.toContain('status=active');
    expect(query).not.toContain('status');
  });

  it('is not hidden by the Marketing.Coupons flag: only the permission decides', async () => {
    server.use(http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([coupon()]))));
    renderWithToasts(<CouponsPage />);

    expect(await screen.findByRole('heading', { name: couponsCopy.title })).toBeInTheDocument();
  });
});

describe('coupon form', () => {
  it('creates a coupon with a date-only end and every optional field explicit', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/coupons`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(details({ id: 6 }), { status: 201 });
      }),
    );
    renderWithToasts(<CouponsPage />);
    await user.type(await screen.findByLabelText(startsWith(couponsCopy.fields.code)), 'EID50');
    await user.type(screen.getByLabelText(startsWith(couponsCopy.fields.value)), '15');
    await user.type(screen.getByLabelText(startsWith(couponsCopy.fields.endsAt)), '2026-12-31');
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() => expect(body.code).toBe('EID50'));
    expect(body).toMatchObject({
      discountType: 'Percent',
      discountValue: 15,
      endsAt: '2026-12-31',
      maxDiscountAmount: null,
      maxUsesPerUser: 1,
      maxUsesTotal: null,
      minOrderAmount: null,
      startsAt: null,
    });
    expect(screen.getByText(couponsCopy.fields.endsAt, { exact: false })).toBeInTheDocument();
  });

  it('limits the coupon to the chosen sections and books and sends the ids', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/coupons`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(details({ id: 6 }), { status: 201 });
      }),
    );
    renderWithToasts(<CouponsPage />);
    await user.type(await screen.findByLabelText(startsWith(couponsCopy.fields.code)), 'NOVELS');
    await user.type(screen.getByLabelText(startsWith(couponsCopy.fields.value)), '10');
    await user.click(await screen.findByRole('checkbox', { name: /روايات \/ تاريخية/ }));
    const option = await screen.findByRole('option', { name: 'ظلال الحكاية' });

    await user.selectOptions(option.closest('select') as HTMLSelectElement, '9');
    expect(await screen.findByText('ظلال الحكاية', { selector: 'span' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() => expect(body.code).toBe('NOVELS'));
    expect(body).toMatchObject({ bookIds: [9], categoryIds: [12] });
  });

  it('says why the end date is the end of the day', async () => {
    server.use(http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([]))));
    renderWithToasts(<CouponsPage />);
    await screen.findByLabelText(startsWith(couponsCopy.fields.code));

    expect(screen.getByText(messages.admin.form.endOfDayNote)).toBeInTheDocument();
  });

  it('shows a taken code as an error on the code field', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/coupons`, () => problem(409, 'coupon_code_taken')),
    );
    renderWithToasts(<CouponsPage />);
    await user.type(await screen.findByLabelText(startsWith(couponsCopy.fields.code)), 'EID50');
    await user.type(screen.getByLabelText(startsWith(couponsCopy.fields.value)), '15');
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(await screen.findByText(couponsCopy.errors.duplicate)).toBeInTheDocument();
  });

  it('edits with a full replace that carries the rowVersion of the details', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([coupon()]))),
      http.get(`${BASE}/admin/coupons/5`, () => HttpResponse.json(details())),
      http.put(`${BASE}/admin/coupons/5`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(details());
      }),
    );
    renderWithToasts(<CouponsPage />);
    await user.click(await screen.findByRole('button', { name: `${copy.edit} WELCOME10` }));

    const value = await screen.findByLabelText(startsWith(couponsCopy.fields.value));

    await user.clear(value);
    await user.type(value, '12');
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() => expect(body.discountValue).toBe(12));
    expect(body.rowVersion).toEqual(toRowVersion(ROW_VERSION));
    expect(body).toMatchObject({
      code: 'WELCOME10',
      endsAt: '2026-12-31',
      maxDiscountAmount: null,
      maxUsesTotal: 500,
      minOrderAmount: 200,
    });
  });

  it('shows the scope of each coupon and sends the one chosen in the form', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};

    server.use(
      http.get(`${BASE}/admin/coupons`, () =>
        HttpResponse.json(page([coupon({ scope: 'Library' })])),
      ),
      http.get(`${BASE}/admin/coupons/5`, () => HttpResponse.json(details({ scope: 'Library' }))),
      http.put(`${BASE}/admin/coupons/5`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(details());
      }),
    );
    renderWithToasts(<CouponsPage />);
    expect(await screen.findAllByText(couponsCopy.scopes.Library)).not.toHaveLength(0);
    await user.click(screen.getByRole('button', { name: `${copy.edit} WELCOME10` }));

    const scope = await screen.findByLabelText(startsWith(couponsCopy.fields.scope));

    expect(scope).toHaveValue('Library');
    await user.selectOptions(scope, 'Store');
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() => expect(body.scope).toBe('Store'));
  });

  it('switches a coupon off with the status route', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([coupon()]))),
      http.get(`${BASE}/admin/coupons/5`, () => HttpResponse.json(details())),
      http.patch(`${BASE}/admin/coupons/5/status`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(details({ isActive: false }));
      }),
    );
    renderWithToasts(<CouponsPage />);
    await user.click(await screen.findByRole('button', { name: `${copy.edit} WELCOME10` }));
    await user.click(await screen.findByRole('switch'));

    await waitFor(() => expect(body).toEqual({ isActive: false }));
  });
});

describe('coupon usages and delete', () => {
  it('lists who used the coupon and marks a cancelled order as refunded', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([coupon()]))),
      http.get(`${BASE}/admin/coupons/5/usages`, () =>
        HttpResponse.json(
          page([
            {
              discountAmount: 15,
              id: 1,
              isOrderCancelled: true,
              orderId: '11111111-1111-1111-1111-111111111111',
              orderNumber: 'AS-1001',
              usedAt: '2026-11-01T10:00:00Z',
              userEmail: null,
              userId: 3,
              userName: 'منى علي',
            },
          ]),
        ),
      ),
    );
    renderWithToasts(<CouponsPage />);
    await user.click(
      await screen.findByRole('button', { name: `${couponsCopy.usages} WELCOME10` }),
    );

    const dialog = await screen.findByRole('dialog');

    expect((await within(dialog).findAllByText('منى علي'))[0]).toBeInTheDocument();
    expect((await within(dialog).findAllByText(couponsCopy.refunded))[0]).toBeInTheDocument();
  });

  it('asks before deleting and deletes after the confirm', async () => {
    const user = userEvent.setup();
    let isDeleted = false;

    server.use(
      http.get(`${BASE}/admin/coupons`, () => HttpResponse.json(page([coupon()]))),
      http.delete(`${BASE}/admin/coupons/5`, () => {
        isDeleted = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithToasts(<CouponsPage />);
    await user.click(await screen.findByRole('button', { name: `${copy.delete} WELCOME10` }));
    expect(isDeleted).toBe(false);
    await user.click(await screen.findByRole('button', { name: couponsCopy.confirmDelete }));

    await waitFor(() => expect(isDeleted).toBe(true));
  });
});

describe('discounts', () => {
  it('reads the book for its rowVersion, then sends the price and discount after a confirm', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};

    server.use(
      http.get(`${BASE}/admin/books`, () => HttpResponse.json(page([book()]))),
      http.get(`${BASE}/admin/books/9`, () =>
        HttpResponse.json({ ...book(), rowVersion: ROW_VERSION }),
      ),
      http.patch(`${BASE}/admin/books/9/price`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json({ ...book({ discountPercent: 30 }), rowVersion: ROW_VERSION });
      }),
    );
    renderWithToasts(<DiscountsPage />);
    await user.click(
      await screen.findByRole('button', { name: `${copy.discounts.editPrice} ظلال الحكاية` }),
    );

    const discount = await screen.findByLabelText(startsWith(copy.discounts.discountLabel));

    await user.clear(discount);
    await user.type(discount, '30');
    await user.click(screen.getByRole('button', { name: copy.save }));
    await user.click(await screen.findByRole('button', { name: copy.discounts.confirm }));

    await waitFor(() => expect(body.discountPercent).toBe(30));
    expect(body.price).toBe(150);
    expect(body.rowVersion).toEqual(toRowVersion(ROW_VERSION));
  });

  it('refuses the screen without Books.EditPrice', async () => {
    mocks.permissions = ['Coupons.Manage'];
    renderWithToasts(<DiscountsPage />);

    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: copy.discounts.title })).toBeNull(),
    );
  });
});
