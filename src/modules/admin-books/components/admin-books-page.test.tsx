import type { ReactNode } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ToastProvider } from '@/shared/ui/toast';
import { server } from '@/mocks/server';

import { AdminBooksPage } from './admin-books-page';

function Toasts({ children }: { children: ReactNode }) {
  return <ToastProvider label={messages.admin.toastClose}>{children}</ToastProvider>;
}

const mocks = vi.hoisted(() => ({
  params: '' as string,
  permissions: [] as string[],
  replace: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/books',
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(mocks.params),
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

const copy = messages.admin.books;
const LIST = 'http://localhost/api/v1/admin/books';

function book(id: number, over: Record<string, unknown> = {}) {
  return {
    coverImageUrl: null,
    createdAt: '2026-10-01T10:00:00Z',
    discountPercent: 0,
    id,
    internalCode: `BK-${id}`,
    isDeleted: false,
    isFeatured: false,
    isNew: false,
    isbn: `978000000000${id}`,
    lowStockThreshold: 5,
    price: 120,
    slug: `book-${id}`,
    status: 'Published',
    stockQuantity: 42,
    title: `كتاب ${id}`,
    ...over,
  };
}

function page(items: object[], totalCount = items.length) {
  return { items, page: 1, pageSize: 25, totalCount, totalPages: 1 };
}

const seen: URLSearchParams[] = [];

function serve(items: object[]) {
  seen.length = 0;
  server.use(
    http.get(LIST, ({ request }) => {
      seen.push(new URL(request.url).searchParams);

      return HttpResponse.json(page(items, 7));
    }),
    http.get(`${LIST}/low-stock`, () => HttpResponse.json(page([], 3))),
  );
}

const lastList = () => seen.filter((p) => p.get('pageSize') !== '1').at(-1);

describe('AdminBooksPage', () => {
  beforeEach(() => {
    mocks.params = '';
    mocks.permissions = ['Books.Edit'];
    mocks.replace.mockClear();
  });

  it('lists the books the way the API sent them', async () => {
    serve([
      book(1, { discountPercent: 20 }),
      book(2, { stockQuantity: 3, status: 'Draft' }),
      book(3, { stockQuantity: 0 }),
    ]);
    render(<AdminBooksPage />, { wrapper: Toasts });

    expect((await screen.findAllByText('كتاب 1'))[0]).toBeInTheDocument();
    // hand-written from the fixtures: price 120, discount 20, stock 42 / 3 (under 5) / 0
    expect(screen.getAllByText('120 ج.م').length).toBe(3);
    expect(screen.getByText('خصم 20%')).toBeInTheDocument();
    const tone = (name: string) =>
      [...document.querySelectorAll(`[data-tone="${name}"]`)].map((node) => node.textContent);

    expect(tone('ok')).toEqual(['42']);
    expect(tone('low')).toEqual(['3']);
    expect(tone('out')).toEqual(['0']);
    expect(tone('neutral')).toEqual([messages.admin.status.book.Draft]);
    expect(screen.getAllByRole('link', { name: copy.viewBook })[0]).toHaveAttribute(
      'href',
      '/books/book-1',
    );
  });

  it('fills the four summary cards from the API totals', async () => {
    serve([book(1)]);
    render(<AdminBooksPage />, { wrapper: Toasts });

    const cards = await screen.findByRole('region', { name: copy.kpiLabel });

    // total 7, published 7, out of print 7 (the list stub), low stock 3 (its own endpoint)
    await waitFor(() => expect(within(cards).getAllByText('7')).toHaveLength(3));
    expect(within(cards).getByText('3')).toBeInTheDocument();
  });

  it('writes a tab into the URL: the status by name, low stock and deleted as a view', async () => {
    serve([book(1)]);
    render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 1');

    await userEvent.click(screen.getByRole('button', { name: copy.tabs.Published }));
    expect(mocks.replace).toHaveBeenLastCalledWith(
      expect.stringContaining('status=Published'),
      expect.anything(),
    );

    await userEvent.click(screen.getByRole('button', { name: copy.tabs.lowStock }));
    expect(mocks.replace).toHaveBeenLastCalledWith(
      expect.stringContaining('view=lowStock'),
      expect.anything(),
    );
  });

  it('asks the API for low stock books on that view', async () => {
    mocks.params = 'view=lowStock';
    serve([book(1, { stockQuantity: 2 })]);
    render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 1');

    expect(lastList()?.get('lowStock')).toBe('true');
    expect(screen.getByRole('button', { name: copy.tabs.lowStock })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('shows only the deleted rows on the deleted view and asks for includeDeleted', async () => {
    mocks.params = 'view=deleted';
    serve([book(1), book(2, { isDeleted: true })]);
    render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 2');

    expect(lastList()?.get('includeDeleted')).toBe('true');
    expect(screen.queryByText('كتاب 1')).toBeNull();
    expect(screen.getByText(copy.deleted, { selector: 'span' })).toBeInTheDocument();
  });

  it('drops a numeric status from the URL instead of sending it', async () => {
    mocks.params = 'status=3';
    serve([book(1)]);
    render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 1');

    expect(lastList()?.has('status')).toBe(false);
  });

  it('shows an error with a retry when the list fails', async () => {
    server.use(http.get(LIST, () => new HttpResponse(null, { status: 500 })));
    render(<AdminBooksPage />, { wrapper: Toasts });

    expect(
      await screen.findByRole('button', { name: messages.admin.table.retry }),
    ).toBeInTheDocument();
  });

  it('shows nothing of the page without Books.Edit', () => {
    mocks.permissions = ['Orders.View'];
    render(<AdminBooksPage />, { wrapper: Toasts });

    expect(screen.queryByRole('heading', { level: 1, name: copy.title })).toBeNull();
  });

  it('links add to the create form for Books.Create and shows no add link without it', async () => {
    mocks.permissions = ['Books.Edit', 'Books.Create'];
    serve([book(1)]);
    const view = render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 1');

    expect(screen.getByRole('link', { name: copy.add })).toHaveAttribute(
      'href',
      '/admin/books/new',
    );
    view.unmount();

    mocks.permissions = ['Books.Edit'];
    render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 1');
    expect(screen.queryByRole('link', { name: copy.add })).toBeNull();
  });

  it('links each row to its edit form and keeps delete drawn but disabled', async () => {
    serve([book(4)]);
    render(<AdminBooksPage />, { wrapper: Toasts });
    await screen.findAllByText('كتاب 4');

    expect(screen.getAllByRole('link', { name: copy.editBook })[0]).toHaveAttribute(
      'href',
      '/admin/books/4',
    );
    expect(screen.getAllByRole('button', { name: copy.deleteBook })[0]).toBeDisabled();
  });
});
