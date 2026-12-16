import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminBookCreatePage, AdminBookEditPage } from './admin-book-form-pages';

const mocks = vi.hoisted(() => ({ permissions: [] as string[], replace: vi.fn() }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/books/5',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(''),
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

const copy = messages.admin.bookForm;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };

function details(over: Record<string, unknown> = {}) {
  return {
    authors: [{ authorId: 7, displayOrder: 0, name: 'سامي الحكيم', role: 'Author' }],
    categories: [{ categoryId: 30, isPrimary: true, name: 'روايات' }],
    coverImageUrl: null,
    coverImagePublicId: null,
    coverType: 'Hardcover',
    createdAt: '2026-10-01T10:00:00Z',
    description: 'وصف',
    discountPercent: 20,
    id: 5,
    images: [],
    internalCode: 'AS-0142',
    isDeleted: false,
    isFeatured: false,
    isNew: false,
    isbn: '9780000000002',
    language: 'Arabic',
    lowStockThreshold: 5,
    pageCount: 320,
    price: 150,
    publishYear: 2025,
    publisherId: 3,
    rowVersion: 'AAAAAAAAB9E=',
    slug: 'book-5',
    status: 'Published',
    stockQuantity: 42,
    title: 'ظلال الحكاية',
    updatedAt: '2026-11-01T10:00:00Z',
    ...over,
  };
}

const paged = (items: unknown[], totalPages = 1) =>
  HttpResponse.json({ items, page: 1, pageSize: 100, totalCount: items.length, totalPages });

function serveOptions() {
  server.use(
    http.get(`${BASE}/admin/authors`, () =>
      paged([
        { id: 7, name: 'سامي الحكيم' },
        { id: 8, name: 'عمر الشريف' },
      ]),
    ),
    http.get(`${BASE}/categories`, () =>
      HttpResponse.json([
        {
          bookCount: 0,
          children: [
            { bookCount: 0, children: [], id: 31, imageUrl: null, name: 'تاريخية', slug: 'h' },
          ],
          id: 30,
          imageUrl: null,
          name: 'روايات',
          slug: 'novels',
        },
      ]),
    ),
    http.get(`${BASE}/admin/publishers`, () => paged([{ id: 3, name: 'دار الأسمى' }])),
  );
}

function renderPage(ui: React.ReactElement) {
  return render(<ToastProvider label="toasts">{ui}</ToastProvider>);
}

const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
const byLabel = (name: string) => screen.getByLabelText(startsWith(name));
const findByLabel = (name: string) => screen.findByLabelText(startsWith(name));
const queryByLabel = (name: string) => screen.queryByLabelText(startsWith(name));
const problem = (status: number, code: string) =>
  HttpResponse.json(
    { code, status, title: 'x', type: 'about:blank' },
    { headers: PROBLEM, status },
  );

async function fillCreateForm() {
  await findByLabel(copy.fields.title);
  await userEvent.type(byLabel(copy.fields.title), 'كتاب جديد');
  await userEvent.type(byLabel(copy.fields.internalCode), 'AS-9');
  await userEvent.type(byLabel(copy.fields.price), '99.5');
  await userEvent.selectOptions(byLabel(copy.fields.publisher), 'دار الأسمى');
  await userEvent.selectOptions(byLabel(copy.fields.author), 'سامي الحكيم');
  await userEvent.selectOptions(byLabel(copy.fields.category), 'روايات');
}

const saveButton = () => screen.getAllByRole('button', { name: copy.save })[0] as HTMLElement;

describe('AdminBookCreatePage', () => {
  beforeEach(() => {
    mocks.permissions = ['Books.Edit', 'Books.Create'];
    mocks.replace.mockClear();
    serveOptions();
  });

  it('sends the multipart body, says so and empties the form', async () => {
    let body: FormData | null = null;

    server.use(
      http.post(`${BASE}/admin/books`, async ({ request }) => {
        body = await request.formData();

        return HttpResponse.json(details({ id: 12 }), { status: 201 });
      }),
    );
    renderPage(<AdminBookCreatePage />);
    await fillCreateForm();
    await userEvent.click(saveButton());

    expect(await screen.findByText(copy.createdNext)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByLabelText(startsWith(copy.fields.title))).toHaveValue(''),
    );
    expect(mocks.replace).not.toHaveBeenCalled();

    const sent = body as unknown as FormData;

    expect(sent.get('title')).toBe('كتاب جديد');
    expect(sent.get('internalCode')).toBe('AS-9');
    expect(sent.get('price')).toBe('99.5');
    expect(sent.get('publisherId')).toBe('3');
    expect(sent.get('status')).toBe('Draft');
    expect(JSON.parse(String(sent.get('authors')))).toEqual([
      { authorId: 7, displayOrder: 0, role: 'Author' },
    ]);
    expect(JSON.parse(String(sent.get('categories')))).toEqual([
      { categoryId: 30, isPrimary: true },
    ]);
  });

  it('lists publishers and authors that have no book yet, from every admin page', async () => {
    const asked: string[] = [];

    server.use(
      http.get(`${BASE}/admin/publishers`, ({ request }) => {
        const query = new URL(request.url).searchParams;

        asked.push(`${query.get('page')}:${query.get('pageSize')}`);

        return query.get('page') === '1'
          ? paged([{ booksCount: 0, id: 3, name: 'دار الأسمى' }], 2)
          : paged([{ booksCount: 0, id: 4, name: 'دار النور' }], 2);
      }),
    );
    renderPage(<AdminBookCreatePage />);
    const publisher = await findByLabel(copy.fields.publisher);

    expect(within(publisher).getByRole('option', { name: 'دار الأسمى' })).toBeInTheDocument();
    expect(within(publisher).getByRole('option', { name: 'دار النور' })).toBeInTheDocument();
    expect(asked).toEqual(['1:100', '2:100']);
  });

  it('falls back to the public lists when the admin lists are forbidden', async () => {
    server.use(
      http.get(`${BASE}/admin/publishers`, () => problem(403, 'forbidden')),
      http.get(`${BASE}/admin/authors`, () => problem(403, 'forbidden')),
      http.get(`${BASE}/publishers`, () => HttpResponse.json([{ id: 9, name: 'دار عامة' }])),
      http.get(`${BASE}/authors/options`, () => HttpResponse.json([{ id: 10, name: 'كاتب عام' }])),
    );
    renderPage(<AdminBookCreatePage />);
    const publisher = await findByLabel(copy.fields.publisher);

    expect(within(publisher).getByRole('option', { name: 'دار عامة' })).toBeInTheDocument();
    expect(
      within(byLabel(copy.fields.author)).getByRole('option', { name: 'كاتب عام' }),
    ).toBeInTheDocument();
  });

  it('shows the load failure when an admin list fails for another reason', async () => {
    server.use(http.get(`${BASE}/admin/publishers`, () => problem(500, 'server_error')));
    renderPage(<AdminBookCreatePage />);

    expect(await screen.findByText(copy.optionsErrorTitle)).toBeInTheDocument();
  });

  it('checks the required boxes before sending anything', async () => {
    let calls = 0;

    server.use(
      http.post(`${BASE}/admin/books`, () => {
        calls += 1;

        return HttpResponse.json(details(), { status: 201 });
      }),
    );
    renderPage(<AdminBookCreatePage />);
    await findByLabel(copy.fields.title);
    await userEvent.click(saveButton());

    expect(
      (await screen.findAllByText(messages.admin.form.required)).length,
    ).toBeGreaterThanOrEqual(4);
    expect(calls).toBe(0);
  });

  it.each([
    ['books_isbn_taken', copy.fields.isbn],
    ['books_internal_code_taken', copy.fields.internalCode],
  ])('shows the 409 %s under its own box', async (code, fieldLabel) => {
    server.use(http.post(`${BASE}/admin/books`, () => problem(409, code)));
    renderPage(<AdminBookCreatePage />);
    await fillCreateForm();
    await userEvent.click(saveButton());

    const text = (messages.apiErrors.adminCodes as Record<string, string>)[code] as string;
    const box = byLabel(fieldLabel);

    expect(await screen.findByText(text)).toBeInTheDocument();
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('shows the field errors of a 400 next to their boxes', async () => {
    server.use(
      http.post(`${BASE}/admin/books`, () =>
        HttpResponse.json(
          { errors: { Title: ['العنوان مرفوض'] }, status: 400, title: 'x', type: 'about:blank' },
          { headers: PROBLEM, status: 400 },
        ),
      ),
    );
    renderPage(<AdminBookCreatePage />);
    await fillCreateForm();
    await userEvent.click(saveButton());

    expect(await screen.findByText('العنوان مرفوض')).toBeInTheDocument();
    expect(byLabel(copy.fields.title)).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows nothing without Books.Create', () => {
    mocks.permissions = ['Books.Edit'];
    renderPage(<AdminBookCreatePage />);

    expect(queryByLabel(copy.fields.title)).toBeNull();
  });
});

describe('AdminBookEditPage', () => {
  beforeEach(() => {
    mocks.permissions = ['Books.Edit'];
    mocks.replace.mockClear();
    serveOptions();
    server.use(http.get(`${BASE}/admin/books/5`, () => HttpResponse.json(details())));
  });

  it('loads the book, keeps stock read-only, and puts the frame values in the boxes', async () => {
    renderPage(<AdminBookEditPage id="5" />);

    expect(await screen.findByDisplayValue('ظلال الحكاية')).toBeInTheDocument();
    expect(byLabel(copy.fields.internalCode)).toHaveValue('AS-0142');
    expect(byLabel(copy.fields.pageCount)).toHaveValue('320');
    // Books.Edit only: the price card is not drawn at all (Books.EditPrice), stock is the server's number (read-only box, changed only by a movement, task 16), and the
    // publish switch is live because it has its own PATCH.
    expect(queryByLabel(copy.fields.price)).toBeNull();
    expect(byLabel(copy.fields.quantity)).toHaveAttribute('readonly');
    expect(byLabel(copy.fields.quantity)).toBeEnabled();
    expect(byLabel(copy.fields.quantity)).toHaveValue('42');
    expect(screen.getByRole('checkbox', { name: copy.fields.published })).toBeEnabled();
    expect(byLabel(copy.fields.lowStock)).toBeEnabled();
    expect(screen.getByRole('link', { name: copy.preview })).toHaveAttribute(
      'href',
      '/books/book-5',
    );
  });

  it('saves with the rowVersion, stays on the page and uses the new rowVersion next time', async () => {
    const bodies: FormData[] = [];

    server.use(
      http.put(`${BASE}/admin/books/5`, async ({ request }) => {
        const body = await request.formData();

        bodies.push(body);

        return HttpResponse.json(
          details({ rowVersion: 'AAAAAAAAB9I=', title: String(body.get('title')) }),
        );
      }),
    );
    renderPage(<AdminBookEditPage id="5" />);

    const title = await findByLabel(copy.fields.title);

    await userEvent.clear(title);
    await userEvent.type(title, 'عنوان معدل');
    await userEvent.click(saveButton());

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]?.get('rowVersion')).toBe('AAAAAAAAB9E=');
    expect(bodies[0]?.get('title')).toBe('عنوان معدل');
    expect(bodies[0]?.has('price')).toBe(false);
    expect(bodies[0]?.has('status')).toBe(false);
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(await screen.findByText(copy.saved)).toBeInTheDocument();

    await userEvent.click(saveButton());
    await waitFor(() => expect(bodies).toHaveLength(2));
    expect(bodies[1]?.get('rowVersion')).toBe('AAAAAAAAB9I=');
  });

  it('shows the differences on a stale rowVersion and saves "mine" with the fresh one', async () => {
    const versions: string[] = [];
    let reads = 0;

    server.use(
      http.get(`${BASE}/admin/books/5`, () =>
        HttpResponse.json(
          reads++ === 0
            ? details()
            : details({ rowVersion: 'AAAAAAAAB9M=', title: 'عنوان الخادم' }),
        ),
      ),
      http.put(`${BASE}/admin/books/5`, async ({ request }) => {
        const body = await request.formData();

        versions.push(String(body.get('rowVersion')));

        return versions.length === 1
          ? problem(409, 'books_concurrency_conflict')
          : HttpResponse.json(
              details({ rowVersion: 'AAAAAAAAB9Q=', title: String(body.get('title')) }),
            );
      }),
    );
    renderPage(<AdminBookEditPage id="5" />);

    const title = await findByLabel(copy.fields.title);

    await userEvent.clear(title);
    await userEvent.type(title, 'عنواني');
    await userEvent.click(saveButton());

    const dialog = await screen.findByRole('alertdialog');
    const row = within(dialog).getByRole('row', { name: new RegExp(copy.fields.title) });

    expect(within(row).getByText('عنواني')).toBeInTheDocument();
    expect(within(row).getByText('عنوان الخادم')).toBeInTheDocument();

    await userEvent.click(
      within(dialog).getByRole('button', { name: messages.admin.conflict.keepMine }),
    );

    await waitFor(() => expect(versions).toEqual(['AAAAAAAAB9E=', 'AAAAAAAAB9M=']));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(byLabel(copy.fields.title)).toHaveValue('عنواني');
  });

  it('replaces the form with the server copy on "load server"', async () => {
    let reads = 0;

    server.use(
      http.get(`${BASE}/admin/books/5`, () =>
        HttpResponse.json(
          reads++ === 0
            ? details()
            : details({ rowVersion: 'AAAAAAAAB9M=', title: 'عنوان الخادم' }),
        ),
      ),
      http.put(`${BASE}/admin/books/5`, () => problem(409, 'books_concurrency_conflict')),
    );
    renderPage(<AdminBookEditPage id="5" />);

    const title = await findByLabel(copy.fields.title);

    await userEvent.clear(title);
    await userEvent.type(title, 'عنواني');
    await userEvent.click(saveButton());
    await userEvent.click(
      await screen.findByRole('button', { name: messages.admin.conflict.loadServer }),
    );

    await waitFor(() => expect(byLabel(copy.fields.title)).toHaveValue('عنوان الخادم'));
  });

  it('shows a not found state for a book that does not exist', async () => {
    server.use(http.get(`${BASE}/admin/books/5`, () => problem(404, 'books_not_found')));
    renderPage(<AdminBookEditPage id="5" />);

    expect(await screen.findByText(copy.notFoundTitle)).toBeInTheDocument();
  });

  it('shows nothing without Books.Edit', () => {
    mocks.permissions = ['Orders.View'];
    renderPage(<AdminBookEditPage id="5" />);

    expect(queryByLabel(copy.fields.title)).toBeNull();
  });
});
