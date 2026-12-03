import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';

import { buildBundleFormData, EMPTY_BUNDLE_VALUES, parseQuantity } from '../lib/bundle-form';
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
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.bundles;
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
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: null,
    endsAt: '2026-12-31T21:59:59Z',
    fixedPrice: 300,
    id: 4,
    imageUrl: null,
    isActive: true,
    isExpired: false,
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
    createdAt: '2026-10-01T10:00:00Z',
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
  return { hasNextPage: false, items, page: 1, pageSize: 20, totalCount: items.length };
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
      <BundlesPage />
    </ToastProvider>,
  );
}

function useList(items: unknown[]) {
  server.use(http.get(`${BASE}/admin/bundles`, () => HttpResponse.json(page(items))));
}

beforeEach(() => {
  mocks.permissions = ['Bundles.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
  server.use(http.get(`${BASE}/admin/books`, () => HttpResponse.json(page([book()]))));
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
    expect(form.get('pricingType')).toBe('PercentOff');
    expect(form.get('title')).toBe('عرض');
    expect(form.get('isActive')).toBe('true');
    expect(form.get('removeImage')).toBeNull();
  });

  it('asks the PUT to drop the image only when editing', () => {
    const values = { ...EMPTY_BUNDLE_VALUES, fixedPrice: '10', title: 'a' };

    expect(
      buildBundleFormData(values, { image: null, isEdit: true, removeImage: true }).get(
        'removeImage',
      ),
    ).toBe('true');
    expect(
      buildBundleFormData(values, { image: null, isEdit: false, removeImage: true }).get(
        'removeImage',
      ),
    ).toBeNull();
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
  it('shows the cards of the list with the state from the API flags', async () => {
    useList([bundle(), bundle({ id: 5, isExpired: true, title: 'عرض قديم' })]);

    renderPage();

    expect(await screen.findByText('عرض الصيف')).toBeInTheDocument();
    expect(screen.getByText('عرض قديم')).toBeInTheDocument();
    const expired = screen.getByText('عرض قديم').closest('li') as HTMLElement;
    const active = screen.getByText('عرض الصيف').closest('li') as HTMLElement;

    expect(within(expired).getByText(copy.stateExpired)).toBeInTheDocument();
    expect(within(active).getByText(copy.stateActive)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    useList([bundle()]);

    const { container } = renderPage();

    await screen.findByText('عرض الصيف');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the forbidden state without Bundles.Manage', () => {
    mocks.permissions = [];

    renderPage();

    expect(screen.queryByText(copy.title)).not.toBeInTheDocument();
  });

  it('refuses a save with no books before any request', async () => {
    useList([]);
    const create = vi.fn();

    server.use(
      http.post(`${BASE}/admin/bundles`, () => {
        create();

        return HttpResponse.json(details(), { status: 201 });
      }),
    );
    const user = userEvent.setup();

    renderPage();

    await user.type(await screen.findByLabelText(new RegExp(`^${copy.fields.title}`)), 'عرض جديد');
    await user.type(
      screen.getByLabelText(new RegExp(`^${copy.fields.fixedPrice.replace(/[()]/g, '\\$&')}`)),
      '100',
    );
    await user.click(screen.getByRole('button', { name: messages.admin.pricing.save }));

    expect(await screen.findByText(copy.errors.items)).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('creates a bundle: items travel as JSON in a multipart body', async () => {
    useList([]);
    let received: FormData | null = null;

    server.use(
      http.post(`${BASE}/admin/bundles`, async ({ request }) => {
        received = await request.formData();

        return HttpResponse.json(details(), { status: 201 });
      }),
    );
    const user = userEvent.setup();

    renderPage();

    await user.type(await screen.findByLabelText(new RegExp(`^${copy.fields.title}`)), 'عرض جديد');
    await user.type(screen.getByLabelText(copy.picker.search), 'ظلال');
    await user.click(await screen.findByRole('button', { name: copy.picker.add }));
    await user.type(
      screen.getByLabelText(new RegExp(`^${copy.fields.fixedPrice.replace(/[()]/g, '\\$&')}`)),
      '250',
    );
    await user.click(screen.getByRole('button', { name: messages.admin.pricing.save }));

    await waitFor(() => expect(received).not.toBeNull());

    const form = received as unknown as FormData;

    expect(form.get('title')).toBe('عرض جديد');
    expect(form.get('items')).toBe('[{"bookId":9,"quantity":1}]');
    expect(form.get('fixedPrice')).toBe('250');
    expect(form.get('pricingType')).toBe('FixedPrice');
  });

  it('puts a taken name on the title field (409 bundle_slug_taken)', async () => {
    useList([]);
    server.use(http.post(`${BASE}/admin/bundles`, () => problem(409, 'bundle_slug_taken')));
    const user = userEvent.setup();

    renderPage();

    await user.type(await screen.findByLabelText(new RegExp(`^${copy.fields.title}`)), 'عرض');
    await user.type(screen.getByLabelText(copy.picker.search), 'ظلال');
    await user.click(await screen.findByRole('button', { name: copy.picker.add }));
    await user.type(
      screen.getByLabelText(new RegExp(`^${copy.fields.fixedPrice.replace(/[()]/g, '\\$&')}`)),
      '100',
    );
    await user.click(screen.getByRole('button', { name: messages.admin.pricing.save }));

    expect(await screen.findByText(copy.errors.duplicate)).toBeInTheDocument();
  });

  it('shows the API message of a 422 in the banner', async () => {
    useList([]);
    server.use(http.post(`${BASE}/admin/bundles`, () => problem(422, 'bundle_pricing_invalid')));
    const user = userEvent.setup();

    renderPage();

    await user.type(await screen.findByLabelText(new RegExp(`^${copy.fields.title}`)), 'عرض');
    await user.type(screen.getByLabelText(copy.picker.search), 'ظلال');
    await user.click(await screen.findByRole('button', { name: copy.picker.add }));
    await user.type(
      screen.getByLabelText(new RegExp(`^${copy.fields.fixedPrice.replace(/[()]/g, '\\$&')}`)),
      '100',
    );
    await user.click(screen.getByRole('button', { name: messages.admin.pricing.save }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.bundle_pricing_invalid),
    ).toBeInTheDocument();
  });

  it('edits: loads the details, shows the computed price and saving, and sends a PUT', async () => {
    useList([bundle()]);
    server.use(http.get(`${BASE}/admin/bundles/4`, () => HttpResponse.json(details())));
    let putUrl = '';

    server.use(
      http.put(`${BASE}/admin/bundles/4`, ({ request }) => {
        putUrl = request.url;

        return HttpResponse.json(details());
      }),
    );
    const user = userEvent.setup();

    renderPage();

    await user.click(
      await screen.findByRole('button', { name: `${messages.admin.pricing.edit} عرض الصيف` }),
    );

    expect(await screen.findByText(copy.preview.saving)).toBeInTheDocument();
    expect(screen.getAllByText('ظلال الحكاية').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: messages.admin.pricing.save }));

    await waitFor(() => expect(putUrl).toContain('/admin/bundles/4'));
  });

  it('switches a bundle off with PATCH status', async () => {
    useList([bundle()]);
    server.use(http.get(`${BASE}/admin/bundles/4`, () => HttpResponse.json(details())));
    let body: unknown = null;

    server.use(
      http.patch(`${BASE}/admin/bundles/4/status`, async ({ request }) => {
        body = await request.json();

        return HttpResponse.json(details({ isActive: false }));
      }),
    );
    const user = userEvent.setup();

    renderPage();

    await user.click(
      await screen.findByRole('button', { name: `${messages.admin.pricing.edit} عرض الصيف` }),
    );
    await user.click(await screen.findByRole('switch'));

    await waitFor(() => expect(body).toEqual({ isActive: false }));
  });

  it('deletes after a confirm, and shows the API reason when it refuses', async () => {
    useList([bundle()]);
    server.use(http.delete(`${BASE}/admin/bundles/4`, () => problem(409, 'bundle_unavailable')));
    const user = userEvent.setup();

    renderPage();

    await user.click(
      await screen.findByRole('button', { name: `${messages.admin.pricing.delete} عرض الصيف` }),
    );

    const dialog = await screen.findByRole('alertdialog');

    await user.click(within(dialog).getByRole('button', { name: copy.confirmDelete }));

    expect(await screen.findByText(copy.deleteBlockedTitle)).toBeInTheDocument();
  });
});
