import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminQuotesPage } from './admin-quotes-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/quotes',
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

const copy = messages.admin.quotesPage;
const BASE = 'http://localhost/api/v1';
const TEXT = 'بعض الظلال أطول من أصحابها.';

function quote(over: Record<string, unknown> = {}) {
  return {
    authorId: null,
    authorName: null,
    bookId: 9,
    bookTitle: 'ظلال الحكاية',
    createdAt: '2026-10-01T10:00:00Z',
    displayDate: null,
    id: 4,
    isActive: true,
    text: TEXT,
    updatedAt: null,
    ...over,
  };
}

function book() {
  return { id: 9, title: 'ظلال الحكاية' };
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

function useLists(items: unknown[]) {
  server.use(
    http.get(`${BASE}/admin/quotes`, () => HttpResponse.json(page(items))),
    http.get(`${BASE}/admin/books/options`, () => HttpResponse.json(page([book()]))),
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminQuotesPage subNav={null} />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Content.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
});

describe('AdminQuotesPage', () => {
  it('lists the quotes with their book and status, and keeps the selection boxes inert', async () => {
    useLists([quote(), quote({ id: 5, isActive: false, text: 'نص مخفي' })]);
    renderPage();

    expect(await screen.findByText(`«${TEXT}»`)).toBeInTheDocument();
    expect(screen.getByText(copy.status.visible, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText(copy.status.hidden, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByLabelText(copy.fields.page)).toBeEnabled();
    expect(screen.getAllByLabelText(copy.selectRow)[0]).toBeDisabled();
  });

  it('shows a dash when a quote has no book, and starts a new quote on the first book', async () => {
    useLists([quote({ bookId: null, bookTitle: null })]);
    renderPage();

    expect(await screen.findByText(copy.noBookCell)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText(copy.fields.book)).toHaveValue('9'));
  });

  it('sends the page from the URL', async () => {
    let query = '';

    mocks.search = 'page=2';
    server.use(
      http.get(`${BASE}/admin/quotes`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([quote()]));
      }),
      http.get(`${BASE}/admin/books/options`, () => HttpResponse.json(page([book()]))),
    );
    renderPage();
    await screen.findByText(`«${TEXT}»`);

    expect(query).toContain('page=2');
  });

  it('refuses a page number that is not a whole number from 1', async () => {
    const user = userEvent.setup();

    useLists([]);
    renderPage();
    await screen.findByRole('option', { name: 'ظلال الحكاية' });
    await user.type(screen.getByLabelText(new RegExp(`^${copy.fields.text}`)), 'نص');
    await user.type(screen.getByLabelText(copy.fields.page), '0');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(await screen.findByText(copy.errors.pageNumber)).toBeInTheDocument();
  });

  it('creates a quote with the chosen book', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> | null = null;

    useLists([]);
    server.use(
      http.post(`${BASE}/admin/quotes`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(quote(), { status: 201 });
      }),
    );
    renderPage();
    await screen.findByRole('option', { name: 'ظلال الحكاية' });
    await user.selectOptions(screen.getByLabelText(copy.fields.book), 'ظلال الحكاية');
    await user.type(screen.getByLabelText(new RegExp(`^${copy.fields.text}`)), 'نص جديد');
    await user.type(screen.getByLabelText(copy.fields.page), '42');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() => expect(body).not.toBeNull());
    expect(body).toMatchObject({
      authorId: null,
      bookId: 9,
      isActive: true,
      pageNumber: 42,
      text: 'نص جديد',
    });
    expect(await screen.findByText(copy.created)).toBeInTheDocument();
  });

  it('asks for the text before sending', async () => {
    const user = userEvent.setup();

    useLists([]);
    renderPage();
    await user.click(await screen.findByRole('button', { name: copy.submit }));

    expect(await screen.findByText(copy.errors.text)).toBeInTheDocument();
  });

  it('shows the API message when the book is gone (422 quote_reference_not_found)', async () => {
    const user = userEvent.setup();

    useLists([]);
    server.use(
      http.post(`${BASE}/admin/quotes`, () =>
        HttpResponse.json(
          { code: 'quote_reference_not_found', status: 422, title: 'x' },
          { status: 422 },
        ),
      ),
    );
    renderPage();
    await user.type(await screen.findByLabelText(new RegExp(`^${copy.fields.text}`)), 'نص');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.quote_reference_not_found),
    ).toBeInTheDocument();
  });

  it('edits a quote in the same panel and sends PUT', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> | null = null;

    useLists([quote({ authorId: 2, displayDate: '2026-11-02' })]);
    server.use(
      http.put(`${BASE}/admin/quotes/4`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json(quote());
      }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: `${copy.edit}: ${TEXT}` }));

    expect(screen.getByRole('heading', { name: copy.editTitle })).toBeInTheDocument();
    expect(screen.getByLabelText(new RegExp(`^${copy.fields.text}`))).toHaveValue(TEXT);

    await user.click(screen.getByLabelText(copy.fields.visible));
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() => expect(body).not.toBeNull());
    expect(body).toMatchObject({
      authorId: 2,
      bookId: 9,
      displayDate: '2026-11-02',
      isActive: false,
      text: TEXT,
    });
  });

  it('deletes only after the confirmation', async () => {
    const user = userEvent.setup();
    let didDelete = false;

    useLists([quote()]);
    server.use(
      http.delete(`${BASE}/admin/quotes/4`, () => {
        didDelete = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: `${copy.delete}: ${TEXT}` }));
    expect(didDelete).toBe(false);
    await user.click(await screen.findByRole('button', { name: copy.deleteConfirm }));

    await waitFor(() => expect(didDelete).toBe(true));
    expect(await screen.findByText(copy.deleted)).toBeInTheDocument();
  });

  it('shows the empty and the error states, and retries', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/quotes`, () => {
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
    useLists([quote()]);

    const { container } = renderPage();

    await screen.findByText(`«${TEXT}»`);

    expect(await axe(container)).toHaveNoViolations();
  });
});
