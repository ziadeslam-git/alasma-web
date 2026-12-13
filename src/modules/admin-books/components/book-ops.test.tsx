import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminBookEditPage } from './admin-book-form-pages';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/books/5',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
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

const form = messages.admin.bookForm;
const ops = messages.admin.bookOps;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const ALL = ['Books.Edit', 'Books.EditPrice', 'Books.Delete'];

function image(id: number, order: number) {
  return {
    altText: `alt ${id}`,
    displayOrder: order,
    id,
    imageUrl: `https://img.test/${id}.jpg`,
    isPrimary: order === 0,
    publicId: `p${id}`,
  };
}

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
    effectiveDiscountPercent: 20,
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

function serveOptions() {
  server.use(
    http.get(`${BASE}/admin/authors`, () =>
      HttpResponse.json({
        items: [{ id: 7, name: 'سامي الحكيم' }],
        page: 1,
        pageSize: 100,
        totalCount: 1,
        totalPages: 1,
      }),
    ),
    http.get(`${BASE}/categories`, () =>
      HttpResponse.json([
        { bookCount: 0, children: [], id: 30, imageUrl: null, name: 'روايات', slug: 'novels' },
      ]),
    ),
    http.get(`${BASE}/admin/publishers`, () =>
      HttpResponse.json({
        items: [{ id: 3, name: 'دار الأسمى' }],
        page: 1,
        pageSize: 100,
        totalCount: 1,
        totalPages: 1,
      }),
    ),
  );
}

// The book the API "holds": GET answers with it, and an operation changes it.
function serveBook(initial: Record<string, unknown> = {}) {
  const state = { book: details(initial) };

  server.use(http.get(`${BASE}/admin/books/5`, () => HttpResponse.json(state.book)));

  return state;
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminBookEditPage id="5" />
    </ToastProvider>,
  );
}

const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
const byLabel = (name: string) => screen.getByLabelText(startsWith(name));
const findByLabel = (name: string) => screen.findByLabelText(startsWith(name));
const problem = (status: number, code: string) =>
  HttpResponse.json(
    { code, status, title: 'x', type: 'about:blank' },
    { headers: PROBLEM, status },
  );

beforeEach(() => {
  mocks.permissions = ALL;
  serveOptions();
});

describe('price card', () => {
  it('asks with before → after, then sends price, discount and rowVersion', async () => {
    const state = serveBook();
    let body: Record<string, unknown> | null = null;

    server.use(
      http.patch(`${BASE}/admin/books/5/price`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        state.book = details({ discountPercent: 10, price: 180, rowVersion: 'AAAAAAAAB9I=' });

        return HttpResponse.json(state.book);
      }),
    );
    renderPage();

    const price = await findByLabel(form.fields.price);

    await userEvent.clear(price);
    await userEvent.type(price, '180');
    await userEvent.clear(byLabel(form.fields.discount));
    await userEvent.type(byLabel(form.fields.discount), '10');
    await userEvent.click(screen.getByRole('button', { name: ops.price.save }));

    const dialog = await screen.findByRole('alertdialog');

    expect(dialog).toHaveTextContent(ops.price.confirmTitle);
    expect(dialog).toHaveTextContent(/150.*←.*180/);
    expect(dialog).toHaveTextContent(/20.*←.*10/);
    expect(body).toBeNull();

    await userEvent.click(within(dialog).getByRole('button', { name: ops.price.confirm }));

    await waitFor(() => expect(body).not.toBeNull());
    expect(body).toEqual({
      discountEndsAt: null,
      discountPercent: 10,
      discountStartsAt: null,
      price: 180,
      rowVersion: 'AAAAAAAAB9E=',
    });
    expect(await screen.findByText(ops.price.saved)).toBeInTheDocument();
    expect(byLabel(form.fields.price)).toHaveValue('180');
  });

  it('sends the days of a scheduled discount as Cairo instants and shows the discount in force', async () => {
    const state = serveBook();
    let body: Record<string, unknown> | null = null;

    server.use(
      http.patch(`${BASE}/admin/books/5/price`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(state.book);
      }),
    );
    renderPage();
    await findByLabel(form.fields.price);

    expect(screen.getByText(ops.price.effective.replace('{percent}', '20'))).toBeInTheDocument();

    await userEvent.type(byLabel(ops.price.startsAt), '2026-12-10');
    await userEvent.type(byLabel(ops.price.endsAt), '2026-12-31');
    await userEvent.click(screen.getByRole('button', { name: ops.price.save }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: ops.price.confirm,
      }),
    );

    await waitFor(() => expect(body).not.toBeNull());
    expect(body).toMatchObject({
      discountEndsAt: '2026-12-31T21:59:59.000Z',
      discountStartsAt: '2026-12-09T22:00:00.000Z',
    });
  });

  it('refuses a bad number before any request', async () => {
    serveBook();
    renderPage();

    const price = await findByLabel(form.fields.price);

    await userEvent.clear(price);
    await userEvent.type(price, 'abc');
    await userEvent.click(screen.getByRole('button', { name: ops.price.save }));

    expect(await screen.findByText(ops.price.priceInvalid)).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('shows the Arabic message of a stale rowVersion (409) in the card', async () => {
    serveBook();
    server.use(
      http.patch(`${BASE}/admin/books/5/price`, () => problem(409, 'books_concurrency_conflict')),
    );
    renderPage();

    const price = await findByLabel(form.fields.price);

    await userEvent.clear(price);
    await userEvent.type(price, '99');
    await userEvent.click(screen.getByRole('button', { name: ops.price.save }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: ops.price.confirm,
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.adminCodes.books_concurrency_conflict,
    );
  });

  it('is not drawn without Books.EditPrice', async () => {
    mocks.permissions = ['Books.Edit'];
    serveBook();
    renderPage();

    await screen.findByDisplayValue('ظلال الحكاية');

    expect(screen.queryByRole('button', { name: ops.price.save })).toBeNull();
  });

  it('waits for the form to be saved when it has unsaved edits', async () => {
    serveBook();
    renderPage();

    const title = await findByLabel(form.fields.title);

    await userEvent.type(title, '!');

    expect(screen.getByRole('button', { name: ops.price.save })).toBeDisabled();
    expect(screen.getAllByText(ops.dirtyHint).length).toBeGreaterThan(0);
  });
});

describe('status card', () => {
  it('sends the chosen status with the rowVersion', async () => {
    const state = serveBook();
    let body: Record<string, unknown> | null = null;

    server.use(
      http.patch(`${BASE}/admin/books/5/status`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        state.book = details({ rowVersion: 'AAAAAAAAB9I=', status: 'Hidden' });

        return HttpResponse.json(state.book);
      }),
    );
    renderPage();

    await userEvent.selectOptions(await findByLabel(ops.status.label), 'Hidden');

    await waitFor(() => expect(body).toEqual({ rowVersion: 'AAAAAAAAB9E=', status: 'Hidden' }));
    expect(await screen.findByText(ops.status.saved)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: form.fields.published })).not.toBeChecked();
  });

  it('turns the publish switch into Published', async () => {
    serveBook({ status: 'Draft' });

    let body: Record<string, unknown> | null = null;

    server.use(
      http.patch(`${BASE}/admin/books/5/status`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(details({ status: 'Published' }));
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('checkbox', { name: form.fields.published }));

    await waitFor(() => expect(body).toEqual({ rowVersion: 'AAAAAAAAB9E=', status: 'Published' }));
  });
});

describe('images manager', () => {
  it('uploads one image with its alt text, then shows the book as the API has it', async () => {
    const state = serveBook({ images: [image(1, 0)] });
    let sent: FormData | null = null;

    server.use(
      http.post(`${BASE}/admin/books/5/images`, async ({ request }) => {
        sent = await request.formData();
        state.book = details({ images: [image(1, 0), image(2, 1)] });

        return HttpResponse.json(image(2, 1), { status: 201 });
      }),
    );
    renderPage();

    await userEvent.type(await findByLabel(ops.images.altLabel), 'غلاف خلفي');
    await userEvent.upload(
      screen.getByLabelText(ops.images.add),
      new File(['x'], 'back.png', { type: 'image/png' }),
    );

    await waitFor(() => expect(sent).not.toBeNull());

    const form2 = sent as unknown as FormData;

    expect(form2.get('altText')).toBe('غلاف خلفي');
    expect((form2.get('image') as File).type).toBe('image/png');
    expect(await screen.findByText(ops.images.uploaded)).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(2);
  });

  it('stops at 8 images: counter, no add control, no request for a 9th', async () => {
    serveBook({ images: Array.from({ length: 8 }, (_, index) => image(index + 1, index)) });
    renderPage();

    expect(await screen.findByText('8 من 8')).toBeInTheDocument();
    expect(screen.getByText(ops.images.limit.replace('{max}', '8'))).toBeInTheDocument();
    expect(screen.queryByLabelText(ops.images.add)).toBeNull();
  });

  it('refuses a file of the wrong type without a request', async () => {
    serveBook();

    let didCall = false;

    server.use(
      http.post(`${BASE}/admin/books/5/images`, () => {
        didCall = true;

        return HttpResponse.json(image(1, 0), { status: 201 });
      }),
    );
    renderPage();

    const input = await screen.findByLabelText(ops.images.add);

    await userEvent.upload(input, new File(['x'], 'a.gif', { type: 'image/gif' }), {
      applyAccept: false,
    });

    expect(await screen.findByText(messages.admin.uploader.typeError)).toBeInTheDocument();
    expect(didCall).toBe(false);
  });

  it('shows the API limit error (books_images_limit) when the server refuses the upload', async () => {
    serveBook();
    server.use(http.post(`${BASE}/admin/books/5/images`, () => problem(422, 'books_images_limit')));
    renderPage();

    await userEvent.upload(
      await screen.findByLabelText(ops.images.add),
      new File(['x'], 'a.png', { type: 'image/png' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.adminCodes.books_images_limit,
    );
  });

  it('reorders by sending every image id in the new order', async () => {
    const state = serveBook({ images: [image(1, 0), image(2, 1), image(3, 2)] });
    let body: Record<string, unknown> | null = null;

    server.use(
      http.put(`${BASE}/admin/books/5/images/order`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        state.book = details({ images: [image(2, 0), image(1, 1), image(3, 2)] });

        return new HttpResponse(null, { status: 200 });
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: `${ops.images.moveLater} 1` }));

    await waitFor(() => expect(body).toEqual({ imageIds: [2, 1, 3] }));
    expect(await screen.findByText(ops.images.reordered)).toBeInTheDocument();
  });

  it('deletes an image only after the question', async () => {
    const state = serveBook({ images: [image(1, 0), image(2, 1)] });
    let removed: string | null = null;

    server.use(
      http.delete(`${BASE}/admin/books/5/images/:imageId`, ({ params }) => {
        removed = String(params.imageId);
        state.book = details({ images: [image(1, 0)] });

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: `${ops.images.remove} 2` }));

    const dialog = await screen.findByRole('alertdialog');

    expect(removed).toBeNull();

    await userEvent.click(within(dialog).getByRole('button', { name: ops.images.removeConfirm }));

    await waitFor(() => expect(removed).toBe('2'));
    expect(await screen.findByText(ops.images.removed)).toBeInTheDocument();
  });
});

describe('delete and restore', () => {
  it('soft-deletes after the question, then shows the badge and a restore button', async () => {
    const state = serveBook();
    let didDelete = false;

    server.use(
      http.delete(`${BASE}/admin/books/5`, () => {
        didDelete = true;
        state.book = details({ isDeleted: true });

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: ops.delete.button }));

    const dialog = await screen.findByRole('alertdialog');

    expect(didDelete).toBe(false);

    await userEvent.click(within(dialog).getByRole('button', { name: ops.delete.confirm }));

    expect(await screen.findByRole('button', { name: ops.delete.restore })).toBeInTheDocument();
    expect(screen.getAllByText(ops.delete.badge).length).toBeGreaterThan(0);
    expect(didDelete).toBe(true);
    expect(screen.getByRole('button', { name: ops.price.save })).toBeDisabled();
  });

  it('restores a deleted book and reads it again', async () => {
    const state = serveBook({ isDeleted: true });
    let didRestore = false;

    server.use(
      http.post(`${BASE}/admin/books/5/restore`, () => {
        didRestore = true;
        state.book = details({ isDeleted: false });

        return HttpResponse.json({ id: 5 });
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: ops.delete.restore }));

    expect(await screen.findByRole('button', { name: ops.delete.button })).toBeInTheDocument();
    expect(didRestore).toBe(true);
    expect(screen.queryByText(ops.delete.deletedNote)).toBeNull();
  });

  it('is not drawn without Books.Delete', async () => {
    mocks.permissions = ['Books.Edit', 'Books.EditPrice'];
    serveBook();
    renderPage();

    await screen.findByDisplayValue('ظلال الحكاية');

    expect(screen.queryByRole('button', { name: ops.delete.button })).toBeNull();
  });
});

describe('stock card', () => {
  const stock = messages.admin.stock;

  it('adjusts by a movement, then shows the stock the server holds now', async () => {
    const state = serveBook();
    const bodies: unknown[] = [];

    mocks.permissions = [...ALL, 'Books.ManageStock'];
    server.use(
      http.post(`${BASE}/admin/books/5/stock-adjustments`, async ({ request }) => {
        bodies.push(await request.json());
        state.book = details({ rowVersion: 'AAAAAAAAB9I=', stockQuantity: 62 });

        return HttpResponse.json(
          {
            createdAt: '2026-11-29T10:20:00Z',
            createdBy: 3,
            id: 1,
            orderId: null,
            quantity: 20,
            reason: 'جرد',
            stockAfter: 62,
            type: 'Purchase',
          },
          { status: 201 },
        );
      }),
    );
    renderPage();

    expect(await screen.findByDisplayValue('42')).toHaveAttribute('readonly');

    await userEvent.click(screen.getByRole('button', { name: stock.adjust }));
    const dialog = within(screen.getByRole('dialog'));

    await userEvent.type(dialog.getByLabelText(startsWith(stock.adjustDialog.quantity)), '20');
    await userEvent.type(dialog.getByLabelText(startsWith(stock.adjustDialog.reason)), 'جرد');
    await userEvent.click(dialog.getByRole('button', { name: stock.adjustDialog.submit }));

    expect(await screen.findByDisplayValue('62')).toBeInTheDocument();
    expect(bodies).toEqual([{ quantityDelta: 20, reason: 'جرد', type: 'Purchase' }]);
  });

  it('is locked while the form has unsaved edits', async () => {
    mocks.permissions = [...ALL, 'Books.ManageStock'];
    serveBook();
    renderPage();

    await userEvent.type(await findByLabel(form.fields.title), '!');

    expect(screen.getByRole('button', { name: stock.adjust })).toBeDisabled();
    expect(screen.getByText(stock.card.dirtyHint)).toBeInTheDocument();
  });

  it('is not drawn without Books.ManageStock', async () => {
    serveBook();
    renderPage();

    await screen.findByDisplayValue('42');

    expect(screen.queryByRole('button', { name: stock.adjust })).toBeNull();
  });
});
