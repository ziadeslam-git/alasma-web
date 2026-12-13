import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';
import { AdminBannersPage } from './admin-banners-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/banners',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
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

const copy = messages.admin.bannersPage;
const BASE = 'http://localhost/api/v1';

function banner(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-09-01T10:00:00Z',
    displayOrder: 1,
    endsAt: '2026-10-31T10:00:00Z',
    id: 1,
    imageUrl: 'http://localhost/img/1.jpg',
    isActive: true,
    linkUrl: '/books',
    placement: 'home',
    startsAt: '2026-10-01T10:00:00Z',
    state: 'Active',
    title: 'بانر الخريف',
    updatedAt: null,
    ...over,
  };
}

const THREE = [
  banner(),
  banner({ id: 2, state: 'Scheduled', title: 'معرض الكتاب' }),
  banner({ id: 3, state: 'Expired', title: 'عرض الصيف' }),
];

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminBannersPage subNav={null} />
    </ToastProvider>,
  );
}

function useList(items: unknown[]) {
  server.use(http.get(`${BASE}/admin/banners`, () => HttpResponse.json(items)));
}

beforeEach(() => {
  mocks.permissions = ['Content.Manage'];
});

describe('AdminBannersPage', () => {
  it('lists the banners of the home placement with the server state', async () => {
    let query = '';

    server.use(
      http.get(`${BASE}/admin/banners`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(THREE);
      }),
    );
    renderPage();

    expect(await screen.findByText('بانر الخريف')).toBeInTheDocument();
    expect(query).toContain('placement=home');
    expect(screen.getByText(copy.status.Active)).toBeInTheDocument();
    expect(screen.getByText(copy.status.Scheduled)).toBeInTheDocument();
    expect(screen.getByText(copy.status.Expired)).toBeInTheDocument();
  });

  it('shows the Hidden state', async () => {
    useList([banner({ isActive: false, state: 'Hidden' })]);
    renderPage();

    expect(await screen.findByText(copy.status.Hidden)).toBeInTheDocument();
  });

  it('shows the empty and the error states, and retries', async () => {
    const user = userEvent.setup();
    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/banners`, () => {
        calls += 1;

        return calls === 1 ? new HttpResponse(null, { status: 500 }) : HttpResponse.json([]);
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

  it('has a working button text field', async () => {
    useList(THREE);
    renderPage();
    await screen.findByText('بانر الخريف');

    expect(screen.getByLabelText(copy.fields.buttonText)).toBeEnabled();
  });

  it('requires an image for a new banner and rejects a bad link before sending', async () => {
    const user = userEvent.setup();
    let posts = 0;

    useList(THREE);
    server.use(
      http.post(`${BASE}/admin/banners`, () => {
        posts += 1;

        return HttpResponse.json(banner(), { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText('بانر الخريف');

    await user.click(screen.getByRole('button', { name: copy.submit }));
    expect(await screen.findByText(copy.errors.image)).toBeInTheDocument();

    await user.upload(
      screen.getByLabelText(copy.fields.image),
      new File(['x'], 'b.png', { type: 'image/png' }),
    );
    await user.type(screen.getByLabelText(copy.fields.link), 'http://evil.test/x');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(await screen.findByText(copy.errors.link)).toBeInTheDocument();
    expect(posts).toBe(0);
  });

  it('rejects an end date before the start date', async () => {
    const user = userEvent.setup();

    useList(THREE);
    renderPage();
    await screen.findByText('بانر الخريف');

    await user.upload(
      screen.getByLabelText(copy.fields.image),
      new File(['x'], 'b.png', { type: 'image/png' }),
    );
    fireEvent.change(screen.getByLabelText(copy.fields.from), { target: { value: '2026-11-10' } });
    fireEvent.change(screen.getByLabelText(copy.fields.to), { target: { value: '2026-11-01' } });
    await user.click(screen.getByRole('button', { name: copy.submit }));

    expect(await screen.findByText(copy.errors.dates)).toBeInTheDocument();
  });

  it('creates a banner as multipart with the image', async () => {
    const user = userEvent.setup();
    let body: FormData | null = null;

    useList(THREE);
    server.use(
      http.post(`${BASE}/admin/banners`, async ({ request }) => {
        body = await request.formData();

        return HttpResponse.json(banner(), { status: 201 });
      }),
    );
    renderPage();
    await screen.findByText('بانر الخريف');

    await user.upload(
      screen.getByLabelText(copy.fields.image),
      new File(['x'], 'b.png', { type: 'image/png' }),
    );
    await user.type(screen.getByLabelText(copy.fields.title), 'بانر جديد');
    await user.type(screen.getByLabelText(copy.fields.link), '/books');
    await user.type(screen.getByLabelText(copy.fields.buttonText), 'تصفح الآن');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() => expect(body).not.toBeNull());
    expect(await screen.findByText(copy.created)).toBeInTheDocument();

    const sent = body as unknown as FormData;

    expect(sent.get('title')).toBe('بانر جديد');
    expect(sent.get('linkUrl')).toBe('/books');
    expect(sent.get('buttonText')).toBe('تصفح الآن');
    expect(sent.get('placement')).toBe('home');
    expect(sent.get('image')).toMatchObject({ size: 1, type: 'image/png' });
  });

  it('loads a banner into the form and updates it', async () => {
    const user = userEvent.setup();
    let path = '';

    useList(THREE);
    server.use(
      http.put(`${BASE}/admin/banners/:id`, ({ request }) => {
        path = new URL(request.url).pathname;

        return HttpResponse.json(banner());
      }),
    );
    renderPage();
    await screen.findByText('بانر الخريف');
    await user.click(screen.getByRole('button', { name: `${copy.edit}: بانر الخريف` }));

    expect(screen.getByLabelText(copy.fields.title)).toHaveValue('بانر الخريف');
    await user.click(screen.getByRole('button', { name: copy.submit }));

    await waitFor(() => expect(path).toBe('/api/v1/admin/banners/1'));
  });

  it('deletes a banner after the confirmation', async () => {
    const user = userEvent.setup();
    let didDelete = false;

    useList(THREE);
    server.use(
      http.delete(`${BASE}/admin/banners/2`, () => {
        didDelete = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await screen.findByText('معرض الكتاب');
    await user.click(screen.getByRole('button', { name: `${copy.delete}: معرض الكتاب` }));
    expect(didDelete).toBe(false);
    await user.click(await screen.findByRole('button', { name: copy.deleteConfirm }));

    await waitFor(() => expect(didDelete).toBe(true));
  });

  it('reorders with the arrow buttons and sends every banner id of the placement', async () => {
    const user = userEvent.setup();
    let sent: unknown = null;

    useList(THREE);
    server.use(
      http.put(`${BASE}/admin/banners/reorder`, async ({ request }) => {
        sent = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await screen.findByText('بانر الخريف');

    expect(screen.getByRole('button', { name: `${copy.moveUp}: بانر الخريف` })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: `${copy.moveDown}: بانر الخريف` }));

    await waitFor(() => expect(sent).toEqual({ bannerIds: [2, 1, 3], placement: 'home' }));
  });

  it('reorders by dragging one banner onto another', async () => {
    let sent: unknown = null;

    useList(THREE);
    server.use(
      http.put(`${BASE}/admin/banners/reorder`, async ({ request }) => {
        sent = await request.json();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();
    await screen.findByText('بانر الخريف');

    const source = screen.getByText('عرض الصيف').parentElement as HTMLElement;
    const target = screen.getByText('بانر الخريف').parentElement as HTMLElement;

    fireEvent.dragStart(source);
    fireEvent.dragOver(target);
    fireEvent.drop(target);

    await waitFor(() => expect(sent).toEqual({ bannerIds: [3, 1, 2], placement: 'home' }));
  });

  it('shows the reorder error from the server', async () => {
    const user = userEvent.setup();

    useList(THREE);
    server.use(
      http.put(`${BASE}/admin/banners/reorder`, () =>
        HttpResponse.json({ code: 'banner_reorder_invalid', status: 422 }, { status: 422 }),
      ),
    );
    renderPage();
    await screen.findByText('بانر الخريف');
    await user.click(screen.getByRole('button', { name: `${copy.moveDown}: بانر الخريف` }));

    const alert = await screen.findByRole('alert');

    expect(within(alert).getByText(/.+/)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    useList(THREE);

    const { container } = renderPage();

    await screen.findByText('بانر الخريف');

    expect(await axe(container)).toHaveNoViolations();
  });
});
