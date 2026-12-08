import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { axe } from '@/test/axe';

import { useAdminNav } from '../nav/use-admin-nav';
import { AdminSearch } from './admin-search';
import { normalizeSearchText } from './search-index';

const mocks = vi.hoisted(() => ({ permissions: [] as string[], roles: ['SuperAdmin'] }));

vi.mock('next/navigation', () => ({ usePathname: () => '/admin' }));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: mocks.roles },
    }),
  };
});

const copy = messages.admin.search;
const shell = messages.admin.shell;
const URL_SEARCH = 'http://localhost/api/v1/admin/search';

const RESULT = {
  authors: [],
  books: [1, 2, 3, 4, 5].map((id) => ({
    coverImageUrl: null,
    id,
    isbn: `978-${id}`,
    slug: `book-${id}`,
    status: 'Published',
    title: `Test book ${id}`,
  })),
  customers: [
    { email: 'a@example.com', fullName: 'Test Customer', id: 9, isActive: true, phone: null },
  ],
  orders: [],
};

function Harness() {
  return <AdminSearch buttonClassName="button" entries={useAdminNav()} />;
}

const requests: string[] = [];

function answer(body: unknown = RESULT) {
  server.use(
    http.get(URL_SEARCH, ({ request }) => {
      requests.push(new URL(request.url).search);
      return HttpResponse.json(body as Record<string, unknown>);
    }),
  );
}

async function openSearch() {
  const user = userEvent.setup();
  const view = render(<Harness />);

  await user.click(screen.getByRole('button', { name: shell.search }));

  return { ...view, input: screen.getByRole('searchbox', { name: copy.input }), user };
}

describe('AdminSearch', () => {
  beforeEach(() => {
    mocks.permissions = Object.values(ADMIN_PERMISSIONS);
    requests.length = 0;
  });

  it('opens with Ctrl+K, focuses the field and offers the quick actions', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.keyboard('{Control>}k{/Control}');

    expect(screen.getByRole('dialog', { name: copy.title })).toBeVisible();
    expect(screen.getByRole('searchbox', { name: copy.input })).toHaveFocus();
    expect(screen.getByRole('link', { name: copy.quick.addBook })).toBeInTheDocument();
  });

  it('asks the API only from two characters, once, with the limit of ten', async () => {
    answer();
    const { input, user } = await openSearch();

    await user.type(input, 'T');
    await user.type(input, 'est');
    await screen.findByRole('link', { name: /Test book 1/ });

    expect(requests).toEqual(['?limit=10&q=Test']);
  });

  it('shows four rows of a group under "all" and every row under its tab', async () => {
    answer();
    const { input, user } = await openSearch();

    await user.type(input, 'Test');
    await screen.findByRole('link', { name: /Test book 1/ });
    const books = screen.getByRole('region', { name: copy.groups.books });

    expect(within(books).getAllByRole('link')).toHaveLength(4);
    await user.click(screen.getByRole('button', { name: new RegExp(`^${copy.groups.books}`) }));
    expect(
      within(screen.getByRole('region', { name: copy.groups.books })).getAllByRole('link'),
    ).toHaveLength(5);
    expect(screen.queryByRole('region', { name: copy.groups.customers })).not.toBeInTheDocument();
  });

  it('moves through the results with the arrows', async () => {
    answer();
    const { input, user } = await openSearch();

    await user.type(input, 'Test');
    const first = await screen.findByRole('link', { name: /Test book 1/ });
    await user.keyboard('{ArrowDown}');
    expect(first).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveFocus();
  });

  it('links a customer to their details by id only', async () => {
    answer();
    const { input, user } = await openSearch();

    await user.type(input, 'Test');

    expect(await screen.findByRole('link', { name: /Test Customer/ })).toHaveAttribute(
      'href',
      '/admin/users?user=9',
    );
  });

  it('says when nothing matches', async () => {
    answer({ authors: [], books: [], customers: [], orders: [] });
    const { input, user } = await openSearch();

    await user.type(input, 'zzzz');

    expect(await screen.findByText(copy.noneTitle.replace('{query}', 'zzzz'))).toBeInTheDocument();
  });

  it('shows the error with a retry that asks again', async () => {
    server.use(http.get(URL_SEARCH, () => new HttpResponse(null, { status: 500 })));
    const { input, user } = await openSearch();

    await user.type(input, 'Test');
    const alert = await screen.findByRole('alert');
    answer();
    await user.click(within(alert).getByRole('button', { name: copy.retry }));

    expect(await screen.findByRole('link', { name: /Test book 1/ })).toBeInTheDocument();
  });

  it('asks nothing and shows no data tab to a user without a search permission', async () => {
    mocks.permissions = [ADMIN_PERMISSIONS.auditView];
    const { input, user } = await openSearch();

    await user.type(input, 'Test');

    await waitFor(() =>
      expect(screen.getByText(copy.noneTitle.replace('{query}', 'Test'))).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('button', { name: new RegExp(`^${copy.groups.orders}`) }),
    ).not.toBeInTheDocument();
    expect(requests).toEqual([]);
  });

  it('finds a setting from the static index', async () => {
    answer({ authors: [], books: [], customers: [], orders: [] });
    const { input, user } = await openSearch();

    await user.type(input, copy.settingEntries.freeShipping);

    expect(await screen.findByRole('region', { name: copy.groups.settings })).toBeInTheDocument();
  });

  it('closes from the close button', async () => {
    const { user } = await openSearch();

    await user.click(screen.getByRole('button', { name: copy.close }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes with one Escape even while the field holds text', async () => {
    answer();
    const { input, user } = await openSearch();

    await user.type(input, 'Test');
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('has no accessibility violations with results', async () => {
    answer();
    const { container, input, user } = await openSearch();

    await user.type(input, 'Test');
    await screen.findByRole('link', { name: /Test book 1/ });

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('normalizeSearchText', () => {
  it('folds the Arabic forms and the digits', () => {
    const written = String.fromCharCode(0x0623, 0x064e, 0x0649, 0x0629, 0x0663);
    const folded = `${String.fromCharCode(0x0627, 0x064a, 0x0647)}3`;

    expect(normalizeSearchText(` ${written} `)).toBe(folded);
  });
});
