import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminEventsPage } from './admin-events-page';

const mocks = vi.hoisted(() => ({
  permissions: [] as string[],
  replace: vi.fn(),
  search: '' as string,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/events',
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

const copy = messages.admin.eventsPage;
const BASE = 'http://localhost/api/v1';
const FUTURE = '2099-10-25T10:00:00Z';
const PAST = '2020-10-03T10:00:00Z';

function event(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-10-01T10:00:00Z',
    endsAt: null,
    id: 4,
    imageUrl: null,
    isActive: true,
    location: 'دار الأسمى',
    slug: 'signing',
    startsAt: FUTURE,
    title: 'حفل توقيع «ظلال الحكاية»',
    updatedAt: null,
    ...over,
  };
}

function details(over: Record<string, unknown> = {}) {
  return { ...event(), description: '<p>تفاصيل الحفل</p>', ...over };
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
      <AdminEventsPage subNav={null} />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Content.Manage'];
  mocks.replace.mockReset();
  mocks.search = '';
});

// A required field has a star after its label.
const label = (text: string) => new RegExp(`^${text}`);

describe('AdminEventsPage', () => {
  it('lists the events with the three status chips and the place next to the date', async () => {
    server.use(
      http.get(`${BASE}/admin/events`, () =>
        HttpResponse.json(
          page([
            event(),
            event({ id: 5, startsAt: PAST, title: 'خبر منشور' }),
            event({ id: 6, isActive: false, title: 'مسودة' }),
          ]),
        ),
      ),
    );
    renderPage();

    expect(await screen.findByText('حفل توقيع «ظلال الحكاية»')).toBeInTheDocument();
    expect(screen.getByText(copy.status.upcoming, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText(copy.status.published, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText(copy.status.draft, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getAllByText(/دار الأسمى/).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(copy.fields.type)).toBeEnabled();
  });

  it('sends the page from the URL', async () => {
    let query = '';

    mocks.search = 'page=3';
    server.use(
      http.get(`${BASE}/admin/events`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([event()]));
      }),
    );
    renderPage();
    await screen.findByText('حفل توقيع «ظلال الحكاية»');

    expect(query).toContain('page=3');
  });

  it('creates an event as multipart with the date at noon Cairo time', async () => {
    const user = userEvent.setup();
    let form: FormData | null = null;

    server.use(
      http.get(`${BASE}/admin/events`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/events`, async ({ request }) => {
        form = await request.formData();

        return HttpResponse.json(details(), { status: 201 });
      }),
    );
    renderPage();
    await user.type(await screen.findByLabelText(label(copy.fields.title)), 'معرض الكتاب');
    await user.type(screen.getByLabelText(label(copy.fields.date)), '2026-10-25');
    await user.type(screen.getByLabelText(copy.fields.place), 'القاهرة');
    await user.type(screen.getByLabelText(label(copy.fields.details)), 'تفاصيل');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() => expect(form).not.toBeNull());
    expect(form!.get('title')).toBe('معرض الكتاب');
    expect(form!.get('startsAt')).toBe('2026-10-25T12:00:00+02:00');
    expect(form!.get('location')).toBe('القاهرة');
    expect(form!.get('description')).toBe('تفاصيل');
    expect(form!.get('isActive')).toBe('true');
    expect(await screen.findByText(copy.created)).toBeInTheDocument();
  });

  it('asks for the title, the date and the details before sending', async () => {
    const user = userEvent.setup();

    server.use(http.get(`${BASE}/admin/events`, () => HttpResponse.json(page([]))));
    renderPage();
    await user.click(await screen.findByRole('button', { name: copy.submit }));

    expect(await screen.findByText(copy.errors.title)).toBeInTheDocument();
    expect(screen.getByText(copy.errors.date)).toBeInTheDocument();
    expect(screen.getByText(copy.errors.details)).toBeInTheDocument();
  });

  it('shows the API messages for a taken title (409) and for wrong dates (422)', async () => {
    const user = userEvent.setup();
    let code = 'events_slug_taken';

    server.use(
      http.get(`${BASE}/admin/events`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/events`, () =>
        HttpResponse.json(
          { code, status: code === 'events_slug_taken' ? 409 : 422, title: 'x' },
          { status: code === 'events_slug_taken' ? 409 : 422 },
        ),
      ),
    );
    renderPage();
    await user.type(await screen.findByLabelText(label(copy.fields.title)), 'عنوان');
    await user.type(screen.getByLabelText(label(copy.fields.date)), '2026-10-25');
    await user.type(screen.getByLabelText(label(copy.fields.details)), 'تفاصيل');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.events_slug_taken),
    ).toBeInTheDocument();

    code = 'events_dates_invalid';
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.events_dates_invalid),
    ).toBeInTheDocument();
  });

  it('loads the description of an event to edit it and sends PUT keeping the start', async () => {
    const user = userEvent.setup();
    let form: FormData | null = null;

    server.use(
      http.get(`${BASE}/admin/events`, () => HttpResponse.json(page([event()]))),
      http.get(`${BASE}/admin/events/4`, () => HttpResponse.json(details())),
      http.put(`${BASE}/admin/events/4`, async ({ request }) => {
        form = await request.formData();

        return HttpResponse.json(details());
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.edit}: حفل توقيع «ظلال الحكاية»` }),
    );

    expect(screen.getByRole('heading', { name: copy.editTitle })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByLabelText(label(copy.fields.details))).toHaveValue('<p>تفاصيل الحفل</p>'),
    );

    await user.click(screen.getByLabelText(copy.fields.visible));
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() => expect(form).not.toBeNull());
    expect(form!.get('startsAt')).toBe(FUTURE);
    expect(form!.get('isActive')).toBe('false');
    expect(await screen.findByText(copy.updated)).toBeInTheDocument();
  });

  it('deletes only after the confirmation', async () => {
    const user = userEvent.setup();
    let didDelete = false;

    server.use(
      http.get(`${BASE}/admin/events`, () => HttpResponse.json(page([event()]))),
      http.delete(`${BASE}/admin/events/4`, () => {
        didDelete = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: `${copy.delete}: حفل توقيع «ظلال الحكاية»` }),
    );
    expect(didDelete).toBe(false);
    await user.click(await screen.findByRole('button', { name: copy.deleteConfirm }));

    await waitFor(() => expect(didDelete).toBe(true));
    expect(await screen.findByText(copy.deleted)).toBeInTheDocument();
  });

  it('shows the empty and the error states, and retries', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/events`, () => {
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
    server.use(http.get(`${BASE}/admin/events`, () => HttpResponse.json(page([event()]))));

    const { container } = renderPage();

    await screen.findByText('حفل توقيع «ظلال الحكاية»');

    expect(await axe(container)).toHaveNoViolations();
  });
});
