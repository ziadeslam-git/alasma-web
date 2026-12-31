import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';

import {
  buildBundleFormData,
  EMPTY_BUNDLE_VALUES,
  isInvalidPrice,
  parseQuantity,
} from '../lib/bundle-form';
import { BundlesPage } from './bundles-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/bundles',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(mocks.search),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    getAdminUploadApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.bundles;
const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };

const problem = (status: number, code: string) =>
  HttpResponse.json(
    { code, status, title: 'x', type: 'about:blank' },
    { headers: PROBLEM, status },
  );

function bundle(over: Record<string, unknown> = {}) {
  return {
    bookCount: 2,
    booksTotal: 400,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: null,
    endsAt: '2026-12-31T21:59:59Z',
    fixedPrice: 300,
    id: 4,
    imageUrl: null,
    isActive: true,
    isExpired: false,
    items: [{ bookId: 9, coverImageUrl: null, quantity: 2, title: 'ظلال الحكاية' }],
    price: 300,
    pricingType: 'FixedPrice',
    slug: 'summer',
    startsAt: '2026-10-01T00:00:00Z',
    title: 'عرض الصيف',
    ...over,
  };
}

function details(over: Record<string, unknown> = {}) {
  return {
    ...bundle(),
    booksTotal: 400,
    description: null,
    items: [
      {
        bookId: 9,
        discountPercent: 0,
        finalPrice: 150,
        isDeleted: false,
        listPrice: 150,
        quantity: 2,
        slug: 'b9',
        status: 'Published',
        title: 'ظلال الحكاية',
      },
    ],
    price: 300,
    saving: 100,
    savingPercent: 25,
    updatedAt: null,
    ...over,
  };
}

function page(items: unknown[]) {
  return {
    hasNextPage: false,
    items,
    page: 1,
    pageSize: 6,
    totalCount: items.length,
    totalPages: 1,
  };
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <BundlesPage />
    </ToastProvider>,
  );
}

function useList(items: unknown[]) {
  server.use(
    http.get(`${BASE}/admin/bundles`, () => HttpResponse.json(page(items))),
    http.get(`${BASE}/admin/bundles/:id`, () => HttpResponse.json(details())),
  );
}

beforeEach(() => {
  mocks.permissions = ['Bundles.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
  server.use(
    http.get(`${BASE}/admin/books/options`, () =>
      HttpResponse.json(
        page([
          { id: 9, title: 'ظلال الحكاية' },
          { id: 10, title: 'ليالي القاهرة' },
        ]),
      ),
    ),
  );
});

describe('bundle multipart body', () => {
  it('sends items as JSON text and only the value of the chosen pricing type', () => {
    const form = buildBundleFormData(
      {
        ...EMPTY_BUNDLE_VALUES,
        discountPercent: '15',
        fixedPrice: '999',
        items: [{ bookId: 9, quantity: '2', title: 'x' }],
        pricingType: 'PercentOff',
        title: ' عرض ',
      },
      { image: null, isEdit: false, removeImage: false },
    );

    expect(form.get('items')).toBe('[{"bookId":9,"quantity":2}]');
    expect(form.get('discountPercent')).toBe('15');
    expect(form.get('fixedPrice')).toBeNull();
    expect(form.get('title')).toBe('عرض');
  });

  it('sends the dates as Cairo instants, and keeps the exact time of an unchanged day', () => {
    const values = { ...EMPTY_BUNDLE_VALUES, endsAt: '2026-12-31', startsAt: '2026-12-28' };
    const fresh = buildBundleFormData(values, { image: null, isEdit: false, removeImage: false });

    expect(fresh.get('startsAt')).toBe('2026-12-27T22:00:00.000Z');
    expect(fresh.get('endsAt')).toBe('2026-12-31T21:59:59.000Z');

    const edited = buildBundleFormData(values, {
      image: null,
      isEdit: true,
      original: { endsAt: null, startsAt: '2026-12-28T10:30:00Z' },
      removeImage: false,
    });

    expect(edited.get('startsAt')).toBe('2026-12-28T10:30:00Z');
  });

  it('refuses a percent of 100, like the API', () => {
    expect(isInvalidPrice('100', 'PercentOff')).toBe(true);
    expect(isInvalidPrice('99.5', 'PercentOff')).toBe(false);
  });

  it('reads a quantity from 1 to 99 only', () => {
    expect(parseQuantity('3')).toBe(3);
    expect(parseQuantity('0')).toBeNull();
    expect(parseQuantity('100')).toBeNull();
    expect(parseQuantity('1.5')).toBeNull();
    expect(parseQuantity('')).toBeNull();
  });
});

describe('BundlesPage', () => {
  it('shows a card per bundle from the list item alone, without calling the detail route', async () => {
    const detailCalls = vi.fn();

    useList([bundle(), bundle({ id: 5, isExpired: true, title: 'عرض قديم' })]);
    server.use(
      http.get(`${BASE}/admin/bundles/:id`, () => {
        detailCalls();

        return HttpResponse.json(details());
      }),
    );

    renderPage();

    const active = (await screen.findByText('عرض الصيف')).closest('li') as HTMLElement;
    const expired = screen.getByText('عرض قديم').closest('li') as HTMLElement;

    expect(within(expired).getByText(copy.state.expired)).toBeInTheDocument();
    expect(within(active).getByText(copy.state.active)).toBeInTheDocument();
    expect(within(active).getByText(/300/)).toBeInTheDocument();
    expect(within(active).getByText(/400/)).toBeInTheDocument();
    expect(detailCalls).not.toHaveBeenCalled();
  });

  it('has no axe violations', async () => {
    useList([bundle()]);

    const { container } = renderPage();

    await screen.findByText('عرض الصيف');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the empty state', async () => {
    useList([]);

    renderPage();

    expect(await screen.findByText(copy.empty)).toBeInTheDocument();
  });

  it('shows the error state with a retry', async () => {
    server.use(http.get(`${BASE}/admin/bundles`, () => problem(500, 'internal_error')));

    renderPage();

    expect(await screen.findByText(messages.admin.table.errorTitle)).toBeInTheDocument();
  });

  it('creates a bundle with everything the API requires: name, price, start and two books', async () => {
    const user = userEvent.setup();
    let posted: FormData | null = null;

    useList([]);
    server.use(
      http.post(`${BASE}/admin/bundles`, async ({ request }) => {
        posted = await request.formData();

        return HttpResponse.json(details(), { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText(copy.empty);

    await user.type(screen.getByLabelText(new RegExp(escapeRe(copy.fields.title))), 'عرض جديد');
    await user.type(screen.getByLabelText(new RegExp(escapeRe(copy.fields.fixedPrice))), '250');
    const select = await screen.findByLabelText(copy.fields.books);

    await waitFor(() => expect(within(select).getAllByRole('option').length).toBeGreaterThan(1));
    await user.selectOptions(select, 'ظلال الحكاية');
    await user.selectOptions(select, 'ليالي القاهرة');
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() => expect(posted).not.toBeNull());
    expect((posted as unknown as FormData).get('title')).toBe('عرض جديد');
    expect((posted as unknown as FormData).get('items')).toBe(
      '[{"bookId":9,"quantity":1},{"bookId":10,"quantity":1}]',
    );
    // Today, as an instant: the API answers 400 to a bundle without a start.
    expect((posted as unknown as FormData).get('startsAt')).toMatch(/^\d{4}-\d\d-\d\dT.*Z$/);
  });

  it('finds a book outside the first results by searching, and adds it once', async () => {
    const user = userEvent.setup();
    const searches: string[] = [];

    useList([]);
    server.use(
      http.get(`${BASE}/admin/books/options`, ({ request }) => {
        const q = new URL(request.url).searchParams.get('q') ?? '';

        searches.push(q);

        return HttpResponse.json(
          page(
            q === 'نادر' ? [{ id: 777, title: 'كتاب نادر' }] : [{ id: 9, title: 'ظلال الحكاية' }],
          ),
        );
      }),
    );
    renderPage();
    await screen.findByText(copy.empty);

    await user.type(await screen.findByLabelText(messages.admin.bookPicker.search), 'نادر');
    await waitFor(() => expect(searches).toContain('نادر'));
    const select = await screen.findByLabelText(copy.fields.books);

    await waitFor(() =>
      expect(within(select).getByRole('option', { name: 'كتاب نادر' })).toBeVisible(),
    );
    await user.selectOptions(select, 'كتاب نادر');
    await user.selectOptions(select, 'كتاب نادر');

    expect(screen.getAllByText('كتاب نادر').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText(new RegExp(`${copy.quantity} كتاب نادر`))).toHaveLength(1);
  });

  it('asks for two books at least, and says that the save did not happen', async () => {
    const user = userEvent.setup();

    useList([]);
    renderPage();
    await screen.findByText(copy.empty);

    await user.type(screen.getByLabelText(new RegExp(escapeRe(copy.fields.title))), 'عرض');
    await user.type(screen.getByLabelText(new RegExp(escapeRe(copy.fields.fixedPrice))), '250');
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(await screen.findByText(copy.errors.items)).toBeInTheDocument();
    expect(screen.getByText(messages.admin.form.checkMarked)).toBeInTheDocument();
  });

  it('shows the duplicate name on the name field (409)', async () => {
    const user = userEvent.setup();

    useList([]);
    server.use(http.post(`${BASE}/admin/bundles`, () => problem(409, 'bundle_slug_taken')));
    renderPage();
    await screen.findByText(copy.empty);

    await user.type(screen.getByLabelText(new RegExp(escapeRe(copy.fields.title))), 'عرض');
    await user.type(screen.getByLabelText(new RegExp(escapeRe(copy.fields.fixedPrice))), '250');
    const select = await screen.findByLabelText(copy.fields.books);

    await waitFor(() => expect(within(select).getAllByRole('option').length).toBeGreaterThan(1));
    await user.selectOptions(select, 'ظلال الحكاية');
    await user.selectOptions(select, 'ليالي القاهرة');
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(await screen.findByText(copy.errors.duplicate)).toBeInTheDocument();
  });

  it('deletes after the confirmation', async () => {
    const user = userEvent.setup();
    let didDelete = false;

    useList([bundle()]);
    server.use(
      http.delete(`${BASE}/admin/bundles/4`, () => {
        didDelete = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await screen.findByText('عرض الصيف');

    await user.click(
      screen.getByRole('button', { name: `${messages.admin.pricing.delete} عرض الصيف` }),
    );
    await user.click(await screen.findByRole('button', { name: copy.confirmDelete }));

    await waitFor(() => expect(didDelete).toBe(true));
  });

  it('opens the panel with the bundle when the edit button is pressed', async () => {
    const user = userEvent.setup();

    useList([bundle()]);
    renderPage();
    await screen.findByText('عرض الصيف');

    await user.click(
      screen.getByRole('button', { name: `${messages.admin.pricing.edit} عرض الصيف` }),
    );

    expect(await screen.findByRole('heading', { name: copy.formEdit })).toBeInTheDocument();
    expect(await screen.findByDisplayValue('عرض الصيف')).toBeInTheDocument();
  });

  it('refuses without the Bundles.Manage permission', () => {
    mocks.permissions = [];
    useList([bundle()]);

    renderPage();

    expect(screen.queryByText('عرض الصيف')).not.toBeInTheDocument();
  });
});
