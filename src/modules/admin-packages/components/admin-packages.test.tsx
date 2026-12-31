import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminPackagesPage } from './admin-packages-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/packages',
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

const copy = messages.admin.packagesPage;
const BASE = 'http://localhost/api/v1/admin';

const SECTIONS = [
  {
    displayOrder: 1,
    durationMonths: 12,
    id: 1,
    isActive: true,
    name: 'سنة واحدة',
    packageCount: 2,
  },
  {
    displayOrder: 2,
    durationMonths: 36,
    id: 2,
    isActive: true,
    name: 'ثلاث سنوات',
    packageCount: 0,
  },
];

function pack(over: Record<string, unknown> = {}) {
  return {
    badgeText: null,
    displayOrder: 1,
    durationText: 'سنة',
    id: 10,
    isActive: true,
    itemCount: 4,
    price: 4500,
    priceNote: null,
    sectionId: 1,
    sectionName: 'سنة واحدة',
    title: 'الباقة الذهبية',
    ...over,
  };
}

const PACKS = [pack(), pack({ id: 11, price: null, priceNote: 'تواصل معنا', title: 'باقة مخصصة' })];

function details(over: Record<string, unknown> = {}) {
  return {
    authorBoxText: '',
    authorBoxTitle: '',
    badgeText: null,
    ctaText: '',
    displayOrder: 1,
    durationText: 'سنة',
    id: 10,
    intro: '',
    isActive: true,
    items: [
      { description: null, displayOrder: 1, id: 21, title: 'ميزة أولى', type: 'Feature' },
      { description: null, displayOrder: 2, id: 22, title: 'ميزة ثانية', type: 'Feature' },
      { description: null, displayOrder: 3, id: 23, title: 'ميزة ثالثة', type: 'Feature' },
      { description: null, displayOrder: 1, id: 31, title: 'شرط', type: 'Condition' },
      { description: null, displayOrder: 1, id: 41, title: 'خطوة', type: 'Step' },
    ],
    price: 4500,
    priceNote: null,
    sectionId: 1,
    sectionName: 'سنة واحدة',
    title: 'الباقة الذهبية',
    ...over,
  };
}

function paged(items: unknown[]) {
  return { items, page: 1, pageSize: 100, totalCount: items.length, totalPages: 1 };
}

function useData(packs: unknown[] = PACKS, sections: unknown[] = SECTIONS) {
  server.use(
    http.get(`${BASE}/package-sections`, () => HttpResponse.json(sections)),
    http.get(`${BASE}/packages`, () => HttpResponse.json(paged(packs))),
  );
}

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminPackagesPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Packages.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminPackagesPage: packages', () => {
  it('lists the packages by section with the price, or the note when there is no price', async () => {
    useData();
    renderPage();

    expect(await screen.findByText('الباقة الذهبية')).toBeInTheDocument();
    expect(screen.getByText(/4[,٬.]?500/)).toBeInTheDocument();
    expect(screen.getByText('تواصل معنا')).toBeInTheDocument();
    expect(screen.getByText(copy.empty)).toBeInTheDocument();
    expect(screen.getAllByText(copy.status.active).length).toBeGreaterThan(0);
    // the requests pill links to the publishing requests page
    expect(screen.getByRole('link', { name: copy.subNav.requests })).toHaveAttribute(
      'href',
      '/admin/publishing-requests',
    );
  });

  it('duplicates a package and says the copy is hidden at the end of the section', async () => {
    const user = userEvent.setup();
    let called = '';

    useData();
    server.use(
      http.post(`${BASE}/packages/:id/duplicate`, ({ params }) => {
        called = String(params.id);

        return HttpResponse.json(details({ id: 99, isActive: false }), { status: 201 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.card.duplicate}: الباقة الذهبية` }),
    );

    expect(await screen.findByText(copy.card.copyKept)).toBeInTheDocument();
    expect(called).toBe('10');
  });

  it('reorders the packages of the section with every id once', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    useData();
    server.use(
      http.put(`${BASE}/packages/reorder`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.card.earlier}: باقة مخصصة` }),
    );

    await waitFor(() => expect(body).toEqual({ packageIds: [11, 10], sectionId: 1 }));
    expect(
      screen.getByRole('button', { name: `${copy.card.earlier}: الباقة الذهبية` }),
    ).toBeDisabled();
  });

  it('asks before hiding a package, then sends the new status', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    useData();
    server.use(
      http.patch(`${BASE}/packages/:id/status`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.card.hide}: الباقة الذهبية` }),
    );
    await user.click(await screen.findByRole('button', { name: copy.hideConfirm }));

    await waitFor(() => expect(body).toEqual({ isActive: false }));
    expect(await screen.findByText(copy.hidden)).toBeInTheDocument();
  });

  it('creates a package with a price, and with the note only when the price is empty', async () => {
    const user = userEvent.setup();
    const bodies: Record<string, unknown>[] = [];

    useData([], SECTIONS);
    server.use(
      http.post(`${BASE}/packages`, async ({ request }) => {
        bodies.push((await request.json()) as Record<string, unknown>);

        return HttpResponse.json(details({ id: 50, items: [] }), { status: 201 });
      }),
      http.get(`${BASE}/packages/50`, () => HttpResponse.json(details({ id: 50, items: [] }))),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: copy.newPackage }));

    const dialog = await screen.findByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: copy.editor.save }));
    expect(await within(dialog).findByText(copy.editor.errors.title)).toBeInTheDocument();
    expect(within(dialog).getByText(copy.editor.errors.section)).toBeInTheDocument();
    expect(within(dialog).getByText(copy.editor.errors.priceOrNote)).toBeInTheDocument();
    // The other five texts the API requires.
    expect(within(dialog).getAllByText(messages.admin.form.required)).toHaveLength(5);
    expect(bodies).toHaveLength(0);

    await user.selectOptions(within(dialog).getByLabelText(new RegExp(copy.editor.section)), '1');
    await user.type(within(dialog).getByLabelText(new RegExp(copy.editor.title)), 'باقة جديدة');
    await user.type(within(dialog).getByLabelText(copy.editor.priceNote), 'اتصل بنا');
    for (const field of ['intro', 'duration', 'authorBoxTitle', 'authorBoxText', 'cta'] as const)
      await user.type(within(dialog).getByLabelText(new RegExp(`^${copy.editor[field]}`)), 'نص');
    await user.click(within(dialog).getByRole('button', { name: copy.editor.save }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({ price: null, priceNote: 'اتصل بنا', sectionId: 1 });
    // saved: the same dialog now shows the three item lists
    expect(
      await screen.findByRole('heading', { name: copy.items.title }, { timeout: 4000 }),
    ).toBeInTheDocument();
  });

  it('reorders the items of one type with every id of that type once', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    useData();
    server.use(
      http.get(`${BASE}/packages/10`, () => HttpResponse.json(details())),
      http.put(`${BASE}/packages/10/items/reorder`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.card.edit}: الباقة الذهبية` }),
    );
    await user.click(await screen.findByRole('button', { name: `${copy.items.later}: ميزة أولى` }));

    await waitFor(() => expect(body).toEqual({ itemIds: [22, 21, 23], type: 'Feature' }));
  });

  it('shows the API message when the package list fails, with a retry', async () => {
    server.use(
      http.get(`${BASE}/package-sections`, () => HttpResponse.json(SECTIONS)),
      http.get(`${BASE}/packages`, () => problem(500, 'server_error')),
    );
    renderPage();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: copy.common.retry })).toBeInTheDocument();
  });

  it('shows the forbidden screen without Packages.Manage', async () => {
    mocks.permissions = ['Orders.View'];
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    useData();

    const { container } = renderPage();

    await screen.findByText('الباقة الذهبية');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('AdminPackagesPage: sections and manuscript types', () => {
  it('refuses to delete a section that has packages with its own Arabic message', async () => {
    const user = userEvent.setup();

    mocks.search = 'view=sections';
    useData();
    server.use(
      http.delete(`${BASE}/package-sections/:id`, () =>
        problem(409, 'package_sections_has_packages'),
      ),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.common.delete}: سنة واحدة` }),
    );
    await user.click(await screen.findByRole('button', { name: copy.deleteConfirm }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.package_sections_has_packages),
    ).toBeInTheDocument();
  });

  it('refuses to delete a manuscript type in use with its own Arabic message', async () => {
    const user = userEvent.setup();

    mocks.search = 'view=types';
    server.use(
      http.get(`${BASE}/manuscript-types`, () =>
        HttpResponse.json([{ displayOrder: 1, id: 7, isActive: true, name: 'رواية' }]),
      ),
      http.delete(`${BASE}/manuscript-types/:id`, () => problem(409, 'manuscript_types_in_use')),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: `${copy.common.delete}: رواية` }));
    await user.click(await screen.findByRole('button', { name: copy.deleteConfirm }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.manuscript_types_in_use),
    ).toBeInTheDocument();
  });

  it('reorders the manuscript types with every id once', async () => {
    const user = userEvent.setup();
    let body: unknown = null;

    mocks.search = 'view=types';
    server.use(
      http.get(`${BASE}/manuscript-types`, () =>
        HttpResponse.json([
          { displayOrder: 1, id: 7, isActive: true, name: 'رواية' },
          { displayOrder: 2, id: 8, isActive: true, name: 'شعر' },
          { displayOrder: 3, id: 9, isActive: false, name: 'قصة' },
        ]),
      ),
      http.put(`${BASE}/manuscript-types/reorder`, async ({ request }) => {
        body = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: `${copy.types.later}: رواية` }));

    await waitFor(() => expect(body).toEqual({ typeIds: [8, 7, 9] }));
  });
});
