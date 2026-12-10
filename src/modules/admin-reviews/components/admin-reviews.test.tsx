import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminReviewsPage } from './admin-reviews-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/reviews',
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

const copy = messages.admin.reviewsPage;
const BASE = 'http://localhost/api/v1';

function review(over: Record<string, unknown> = {}) {
  return {
    bookId: 9,
    bookSlug: 'b9',
    bookTitle: 'ظلال الحكاية',
    comment: 'كتاب يحتضن الروح',
    createdAt: '2026-10-01T10:00:00Z',
    id: 4,
    isVerifiedPurchase: true,
    rating: 5,
    reviewedAt: null,
    reviewedBy: null,
    reviewerName: 'سارة جمال',
    status: 'Pending',
    userId: 3,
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

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminReviewsPage subNav={null} />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Reviews.Moderate'];
  mocks.replace.mockReset();
  mocks.search = '';
  server.use(
    http.get(`${BASE}/admin/reviews/counts`, () =>
      HttpResponse.json({ approved: 7, pending: 3, rejected: 2, total: 12 }),
    ),
  );
});

describe('AdminReviewsPage', () => {
  it("lists the reviews with the status chip and the frame's inert parts", async () => {
    server.use(http.get(`${BASE}/admin/reviews`, () => HttpResponse.json(page([review()]))));
    renderPage();

    expect(await screen.findByText('سارة جمال')).toBeInTheDocument();
    expect(screen.getByText(copy.status.Pending, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByLabelText(copy.searchLabel)).toBeEnabled();
    // The counters come from GET /admin/reviews/counts; only the average has no source.
    expect(await screen.findByText('7')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getAllByText(copy.kpiUnavailable)).toHaveLength(1);
  });

  it('shows the title the reader gave above the comment', async () => {
    server.use(
      http.get(`${BASE}/admin/reviews`, () =>
        HttpResponse.json(page([review({ title: 'عنوان التقييم' })])),
      ),
    );
    renderPage();

    expect(await screen.findByText('عنوان التقييم')).toBeInTheDocument();
    expect(screen.getByText('كتاب يحتضن الروح')).toBeInTheDocument();
  });

  it('sends the search text from the URL as q', async () => {
    let query = '';

    mocks.search = 'q=سارة';
    server.use(
      http.get(`${BASE}/admin/reviews`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([review()]));
      }),
    );
    renderPage();
    await screen.findByText('سارة جمال');

    expect(decodeURIComponent(query)).toContain('q=سارة');
  });

  it('sends the status and the page from the URL', async () => {
    let query = '';

    mocks.search = 'status=Approved&page=2';
    server.use(
      http.get(`${BASE}/admin/reviews`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([review({ status: 'Approved' })]));
      }),
    );
    renderPage();
    await screen.findByText('سارة جمال');

    expect(query).toContain('status=Approved');
    expect(query).toContain('page=2');
  });

  it('writes the chosen status to the URL', async () => {
    const user = userEvent.setup();

    server.use(http.get(`${BASE}/admin/reviews`, () => HttpResponse.json(page([review()]))));
    renderPage();
    await screen.findByText('سارة جمال');
    await user.selectOptions(screen.getByLabelText(copy.filterStatus), copy.status.Approved);

    expect(mocks.replace).toHaveBeenCalledWith(
      expect.stringContaining('status=Approved'),
      expect.anything(),
    );
  });

  it('approves a pending review', async () => {
    const user = userEvent.setup();
    let didApprove = false;

    server.use(
      http.get(`${BASE}/admin/reviews`, () => HttpResponse.json(page([review()]))),
      http.post(`${BASE}/admin/reviews/4/approve`, () => {
        didApprove = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await screen.findByText('سارة جمال');
    await user.click(screen.getByRole('button', { name: `${copy.approve}: سارة جمال` }));

    await waitFor(() => expect(didApprove).toBe(true));
    expect(await screen.findByText(copy.approved)).toBeInTheDocument();
  });

  it('hides after the confirmation and deletes after its own confirmation', async () => {
    const user = userEvent.setup();
    const calls: string[] = [];

    server.use(
      http.get(`${BASE}/admin/reviews`, () => HttpResponse.json(page([review()]))),
      http.post(`${BASE}/admin/reviews/4/reject`, () => {
        calls.push('reject');

        return new HttpResponse(null, { status: 204 });
      }),
      http.delete(`${BASE}/admin/reviews/4`, () => {
        calls.push('delete');

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await screen.findByText('سارة جمال');

    await user.click(screen.getByRole('button', { name: `${copy.hide}: سارة جمال` }));
    expect(calls).toEqual([]);
    await user.click(await screen.findByRole('button', { name: copy.hideConfirm }));
    await waitFor(() => expect(calls).toEqual(['reject']));

    await user.click(screen.getByRole('button', { name: `${copy.delete}: سارة جمال` }));
    await user.click(await screen.findByRole('button', { name: copy.deleteConfirm }));
    await waitFor(() => expect(calls).toEqual(['reject', 'delete']));
  });

  it('approves and hides only a pending review', async () => {
    server.use(
      http.get(`${BASE}/admin/reviews`, () =>
        HttpResponse.json(page([review({ status: 'Rejected' })])),
      ),
    );
    renderPage();
    await screen.findByText('سارة جمال');

    expect(screen.getByRole('button', { name: `${copy.approve}: سارة جمال` })).toBeDisabled();
    expect(screen.getByRole('button', { name: `${copy.hide}: سارة جمال` })).toBeDisabled();
  });

  it('shows the empty and the error states, and retries', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/reviews`, () => {
        calls += 1;

        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(page([]));
      }),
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
    server.use(http.get(`${BASE}/admin/reviews`, () => HttpResponse.json(page([review()]))));

    const { container } = renderPage();

    await screen.findByText('سارة جمال');

    expect(await axe(container)).toHaveNoViolations();
  });
});
