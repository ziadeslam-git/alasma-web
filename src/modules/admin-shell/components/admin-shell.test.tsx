import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ADMIN_FLAGS, ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminShell } from './admin-shell';

type TestUser = {
  features: { key: string; isEnabled: boolean }[];
  fullName: string;
  permissions: string[];
  roles: string[];
};

const mocks = vi.hoisted(() => ({
  logout: vi.fn(),
  pathname: '/admin/orders',
  user: null as TestUser | null,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
  useRouter: () => ({ replace: vi.fn() }),
}));
vi.mock('@/modules/auth', async () => {
  const actual = await vi.importActual<typeof import('@/modules/auth')>('@/modules/auth');

  return {
    ...actual,
    getAuthApi: () => ({ me: vi.fn() }),
    useAuth: () => ({
      logout: mocks.logout,
      setUser: vi.fn(),
      status: 'authenticated',
      user: mocks.user,
    }),
  };
});

const shell = messages.admin.shell;
const nav = messages.admin.nav;
const allPermissions = Object.values(ADMIN_PERMISSIONS);
const allFlags = Object.values(ADMIN_FLAGS).map((key) => ({ key, isEnabled: true }));

function renderShell(roles: string[], permissions: string[]) {
  mocks.user = { features: allFlags, fullName: 'Test Admin', permissions, roles };

  return render(
    <ToastProvider label="toasts">
      <AdminShell>
        <h1>Page</h1>
      </AdminShell>
    </ToastProvider>,
  );
}

const topNav = () => screen.getByRole('navigation', { name: nav.label });

describe('AdminShell (the design frame)', () => {
  beforeEach(() => {
    mocks.pathname = '/admin/orders';
    mocks.logout.mockClear();
  });

  it('draws the eight pills of the design to the owner, the current one marked', () => {
    renderShell(['SuperAdmin'], allPermissions);

    const pills = [...topNav().children];

    expect(pills.map((pill) => pill.getAttribute('data-nav-group'))).toEqual([
      'overview',
      'books',
      'orders',
      'offers',
      'people',
      'content',
      'packages',
      'settings',
    ]);
    expect(within(topNav()).getByRole('link', { name: nav.groups.orders })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(topNav()).getByRole('link', { name: nav.groups.overview })).toHaveAttribute(
      'href',
      '/admin',
    );
  });

  it('shows the pending book requests beside the books pill to the owner only', async () => {
    let asked = 0;

    server.use(
      http.get('*/api/v1/admin/book-requests/counts', () => {
        asked += 1;

        return HttpResponse.json({ approved: 0, pending: 6, rejected: 0 });
      }),
    );
    renderShell(['SuperAdmin'], allPermissions);

    const books = within(topNav()).getByRole('link', { name: new RegExp(nav.groups.books) });

    expect(
      await within(books).findByText(nav.pendingBadge.replace('{count}', '6')),
    ).toBeInTheDocument();
    expect(within(topNav()).getByRole('link', { name: nav.groups.orders }).textContent).toBe(
      nav.groups.orders,
    );
    expect(asked).toBeGreaterThan(0);
  });

  it('does not ask for the pending count without Roles.Manage', () => {
    let asked = 0;

    server.use(
      http.get('*/api/v1/admin/book-requests/counts', () => {
        asked += 1;

        return HttpResponse.json({ approved: 0, pending: 6, rejected: 0 });
      }),
    );
    renderShell(['Admin'], [ADMIN_PERMISSIONS.booksEdit]);

    expect(asked).toBe(0);
  });

  it('draws a group as a live link as soon as one of its pages is built', () => {
    // the audit log page is built, so a user who only has that permission gets a live settings pill
    renderShell(['Admin'], [ADMIN_PERMISSIONS.auditView]);

    const settings = topNav().querySelector('[data-nav-group="settings"]');

    expect(settings?.tagName).toBe('A');
    expect(settings).toHaveAttribute('href', '/admin/audit-log');
  });

  it('draws the groups whose pages are built as live links to their first page', () => {
    renderShell(['SuperAdmin'], allPermissions);

    const link = (group: string) => within(topNav()).getByRole('link', { name: group });

    expect(link(nav.groups.books)).toHaveAttribute('href', '/admin/books');
    expect(link(nav.groups.offers)).toHaveAttribute('href', '/admin/discounts');
    expect(link(nav.groups.people)).toHaveAttribute('href', '/admin/authors');
    expect(link(nav.groups.packages)).toHaveAttribute('href', '/admin/packages');
  });

  it('hides every group the user has no permission for', () => {
    renderShell(['Admin'], ['Orders.View']);

    expect([...topNav().children].map((pill) => pill.getAttribute('data-nav-group'))).toEqual([
      'orders',
    ]);
  });

  it('draws the rail: groups, then the store and the logout', async () => {
    renderShell(['SuperAdmin'], allPermissions);

    const rail = screen.getByRole('complementary', { name: shell.quickNav });

    expect(within(rail).getByRole('link', { name: nav.groups.orders })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(rail).getByRole('link', { name: shell.viewStore })).toHaveAttribute('href', '/');

    await userEvent.click(within(rail).getByRole('button', { name: shell.logout }));

    expect(mocks.logout).toHaveBeenCalledTimes(1);
  });

  it('shows the brand chip with the role and opens search and draws the bell', () => {
    renderShell(['SuperAdmin'], allPermissions);

    expect(screen.getByText(shell.chipName)).toBeInTheDocument();
    expect(screen.getAllByText(messages.admin.roles.SuperAdmin).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: shell.search })).toBeEnabled();
    expect(screen.getByRole('button', { name: messages.admin.notifications.button })).toBeEnabled();
  });

  it('draws the bottom bar and opens the sheet from "more"', async () => {
    renderShell(['SuperAdmin'], allPermissions);

    const bar = screen.getByRole('navigation', { name: shell.bottomNav });

    expect(within(bar).getByRole('link', { name: nav.groups.orders })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(bar).getByText(new RegExp(shell.newBook))).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(within(bar).getByRole('button', { name: shell.more }));

    const sheet = await screen.findByRole('dialog', { name: shell.sheet });

    expect(within(sheet).getAllByText(nav.groups.settings).length).toBeGreaterThan(0);
    expect(within(sheet).getByRole('link', { name: nav.sheetItems.allOrders })).toHaveAttribute(
      'aria-current',
      'page',
    );
    // the frame's lists: a page without a screen is inert "soon", never a link
    expect(within(sheet).getByRole('link', { name: nav.sheetItems.allBooks })).toHaveAttribute(
      'href',
      '/admin/books',
    );
    expect(within(sheet).getByRole('link', { name: nav.sheetItems.discounts })).toHaveAttribute(
      'href',
      '/admin/discounts',
    );
    expect(within(sheet).getByRole('link', { name: nav.sheetItems.banners })).toHaveAttribute(
      'href',
      '/admin/banners',
    );
    expect(within(sheet).getByRole('link', { name: nav.sheetItems.customers })).toHaveAttribute(
      'href',
      '/admin/users',
    );
    expect(
      within(sheet).getByRole('link', { name: nav.sheetItems.abandonedCarts }),
    ).toHaveAttribute('href', '/admin/carts');

    await userEvent.click(within(sheet).getByRole('button', { name: shell.closeSheet }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('opens the same sheet from the menu button of the header', async () => {
    renderShell(['SuperAdmin'], allPermissions);

    await userEvent.click(screen.getByRole('button', { name: shell.openMenu }));

    expect(await screen.findByRole('dialog', { name: shell.sheet })).toBeInTheDocument();
  });

  it('renders the page inside the main landmark', () => {
    renderShell(['Admin'], ['Orders.View']);

    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Page' })).toBeVisible();
  });
});
