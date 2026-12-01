import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { formatDate } from '@/shared/lib/format';
import { ToastProvider } from '@/shared/ui/toast';

import { checkTitle, differsFromSent } from '../lib/page-rules';
import { AdminPagesPage } from './pages-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/pages',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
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

const copy = messages.admin.pages;
const rich = messages.admin.form.rich;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const PRIVACY = 'privacy-policy';
const TERMS = 'terms';
const SAVED_AT = '2026-12-01T09:30:00Z';
const OLD_AT = '2026-10-02T09:30:00Z';

const LIST = [
  { key: PRIVACY, title: 'Privacy', updatedAt: OLD_AT },
  { key: TERMS, title: 'Terms', updatedAt: OLD_AT },
];

function page(key: string, title: string, body: string, updatedAt = OLD_AT) {
  return { body, key, title, updatedAt };
}

function serve(pages: ReturnType<typeof page>[] = [page(PRIVACY, 'Privacy', '<p>old</p>')]) {
  server.use(
    http.get(`${BASE}/admin/pages`, () => HttpResponse.json(LIST)),
    http.get(`${BASE}/admin/pages/:key`, ({ params }) => {
      const found = pages.find((row) => row.key === params.key);

      return found
        ? HttpResponse.json(found)
        : HttpResponse.json({ code: 'x', status: 404, title: 'x', type: 'x' }, { status: 404 });
    }),
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminPagesPage />
    </ToastProvider>,
  );
}

const saveButton = () => screen.getByRole('button', { name: messages.admin.saveBar.save });

describe('admin static pages', () => {
  beforeEach(() => {
    mocks.permissions = ['Pages.Manage'];
  });

  describe('page rules', () => {
    it('checks the title the way the backend does', () => {
      expect(checkTitle('  ')).toBe('required');
      expect(checkTitle('a'.repeat(201))).toBe('tooLong');
      expect(checkTitle('a<b')).toBe('brackets');
      expect(checkTitle('Privacy')).toBeNull();
    });

    it('tells whether the stored text differs from the sent text', () => {
      const sent = { body: '<p>a</p>', title: 'T' };

      expect(differsFromSent(sent, { ...sent })).toBe(false);
      expect(differsFromSent(sent, { ...sent, body: '<p>b</p>' })).toBe(true);
      expect(differsFromSent(sent, { ...sent, title: 'U' })).toBe(true);
    });
  });

  it('shows the 403 screen without Pages.Manage and asks for nothing', async () => {
    mocks.permissions = ['Orders.View'];

    let calls = 0;

    server.use(
      http.get(`${BASE}/admin/pages`, () => {
        calls += 1;

        return HttpResponse.json(LIST);
      }),
    );
    renderPage();

    expect(await screen.findByText(messages.admin.forbidden.title)).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it('shows an error with a retry, then the list', async () => {
    let attempts = 0;

    server.use(
      http.get(`${BASE}/admin/pages`, () => {
        attempts += 1;

        return attempts === 1 ? HttpResponse.error() : HttpResponse.json(LIST);
      }),
      http.get(`${BASE}/admin/pages/:key`, () =>
        HttpResponse.json(page(PRIVACY, 'Privacy', '<p>old</p>')),
      ),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByText('Terms')).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it('shows an empty state when the API returns no pages', async () => {
    server.use(http.get(`${BASE}/admin/pages`, () => HttpResponse.json([])));
    renderPage();

    expect(await screen.findByText(copy.empty)).toBeInTheDocument();
  });

  it('lists the pages with the last update and opens the first one in the editor', async () => {
    serve();
    renderPage();

    expect(await screen.findByText('Terms')).toBeInTheDocument();
    expect(screen.getAllByText(copy.updatedAt.replace('{date}', formatDate(OLD_AT)))).toHaveLength(
      2,
    );
    expect(await screen.findByDisplayValue('Privacy')).toBeInTheDocument();
    expect(await screen.findByDisplayValue('<p>old</p>')).toBeInTheDocument();
    expect(screen.getByText(copy.lastWriteWins)).toBeInTheDocument();
  });

  it('saves the title and body, and shows the stored text when it differs from the sent text', async () => {
    serve();

    let sent: unknown = null;

    server.use(
      http.put(`${BASE}/admin/pages/${PRIVACY}`, async ({ request }) => {
        sent = await request.json();

        return HttpResponse.json(page(PRIVACY, 'Privacy v2', '<p>clean</p>', SAVED_AT));
      }),
    );
    renderPage();

    const title = await screen.findByDisplayValue('Privacy');

    await userEvent.clear(title);
    await userEvent.type(title, 'Privacy v2');
    fireEvent.change(await screen.findByDisplayValue('<p>old</p>'), {
      target: { value: '<p>new</p><script>alert(1)</script>' },
    });
    await userEvent.click(saveButton());

    expect(await screen.findByText(copy.sanitizedChanged)).toBeInTheDocument();
    expect(sent).toEqual({ body: '<p>new</p><script>alert(1)</script>', title: 'Privacy v2' });
    expect(screen.getByDisplayValue('<p>clean</p>')).toBeInTheDocument();
    expect(screen.queryByDisplayValue(/script/)).toBeNull();
    expect(
      screen.getByText(copy.updatedAt.replace('{date}', formatDate(SAVED_AT))),
    ).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull();
  });

  it('says the text is unchanged when the stored text is the one that was sent', async () => {
    serve();
    server.use(
      http.put(`${BASE}/admin/pages/${PRIVACY}`, () =>
        HttpResponse.json(page(PRIVACY, 'Privacy', '<p>same</p>', SAVED_AT)),
      ),
    );
    renderPage();
    fireEvent.change(await screen.findByDisplayValue('<p>old</p>'), {
      target: { value: '<p>same</p>' },
    });
    await userEvent.click(saveButton());

    expect(await screen.findByText(copy.sanitizedSame)).toBeInTheDocument();
    expect(screen.queryByText(copy.sanitizedChanged)).toBeNull();
  });

  it('keeps the draft and shows the reason when the save fails', async () => {
    serve();
    server.use(
      http.put(`${BASE}/admin/pages/${PRIVACY}`, () =>
        HttpResponse.json(
          { status: 500, title: 'boom', type: 'about:blank' },
          { headers: PROBLEM, status: 500 },
        ),
      ),
    );
    renderPage();
    fireEvent.change(await screen.findByDisplayValue('<p>old</p>'), {
      target: { value: '<p>draft</p>' },
    });
    await userEvent.click(saveButton());

    expect(await screen.findByText(new RegExp(copy.saveFailed))).toBeInTheDocument();
    expect(screen.getByDisplayValue('<p>draft</p>')).toBeInTheDocument();
    expect(saveButton()).toBeInTheDocument();
  });

  it('does not send an empty title', async () => {
    serve();

    let calls = 0;

    server.use(
      http.put(`${BASE}/admin/pages/${PRIVACY}`, () => {
        calls += 1;

        return HttpResponse.json(page(PRIVACY, 'x', 'x'));
      }),
    );
    renderPage();
    await userEvent.clear(await screen.findByDisplayValue('Privacy'));
    await userEvent.click(saveButton());

    expect(await screen.findByText(copy.titleErrors.required)).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it('strips a script tag in the preview and renders the allowed tags', async () => {
    serve();
    renderPage();
    fireEvent.change(await screen.findByDisplayValue('<p>old</p>'), {
      target: {
        value: '<p>hello</p><script>window.hacked = 1</script><img src=x onerror=alert(1)>',
      },
    });
    await userEvent.click(screen.getByRole('button', { name: rich.preview }));

    const preview = screen.getByRole('region', { name: rich.previewLabel });

    expect(within(preview).getByText('hello')).toBeInTheDocument();
    expect(preview.querySelector('script')).toBeNull();
    expect(preview.querySelector('[onerror]')).toBeNull();
    expect(preview.innerHTML).not.toContain('hacked');
  });

  it('asks before leaving a page with unsaved edits, and keeps the edits on cancel', async () => {
    serve([page(PRIVACY, 'Privacy', '<p>old</p>'), page(TERMS, 'Terms', '<p>terms</p>')]);
    renderPage();
    fireEvent.change(await screen.findByDisplayValue('<p>old</p>'), {
      target: { value: '<p>edited</p>' },
    });
    await userEvent.click(screen.getByRole('button', { name: `${copy.edit}: Terms` }));

    expect(await screen.findByText(copy.discardTitle)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: messages.admin.confirm.cancel }));
    await waitFor(() => expect(screen.queryByText(copy.discardTitle)).toBeNull());
    expect(screen.getByDisplayValue('<p>edited</p>')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: `${copy.edit}: Terms` }));
    await userEvent.click(await screen.findByRole('button', { name: copy.discardConfirm }));

    expect(await screen.findByDisplayValue('<p>terms</p>')).toBeInTheDocument();
  });

  it('shows an error with a retry when one page cannot be loaded', async () => {
    let attempts = 0;

    server.use(
      http.get(`${BASE}/admin/pages`, () => HttpResponse.json(LIST)),
      http.get(`${BASE}/admin/pages/:key`, () => {
        attempts += 1;

        return attempts === 1
          ? HttpResponse.error()
          : HttpResponse.json(page(PRIVACY, 'Privacy', '<p>old</p>'));
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: messages.admin.table.retry }));

    expect(await screen.findByDisplayValue('<p>old</p>')).toBeInTheDocument();
  });
});
