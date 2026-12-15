import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ADMIN_FLAGS, ADMIN_PERMISSIONS, ROLES } from '@/shared/config/admin-permissions';
import { axe } from '@/test/axe';

import { AdminMenuPage } from './menu-page';

const session = vi.hoisted(() => ({
  logout: vi.fn(),
  user: {
    features: [] as { key: string; isEnabled: boolean }[],
    permissions: [] as string[],
    roles: [] as string[],
  },
}));

vi.mock('@/modules/auth', () => ({
  getAdminApiClient: () => ({ GET: () => Promise.resolve({ data: { pending: 4 } }) }),
  useAuth: () => session,
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/admin/menu' }));

const shell = messages.admin.shell;
const nav = messages.admin.nav;

function signIn(permissions: string[], roles: string[] = []) {
  // every backend flag on: a group behind a flag the API did not send is hidden (nav-filter)
  const features = Object.values(ADMIN_FLAGS).map((key) => ({ key, isEnabled: true }));
  session.user = { features, permissions, roles };
}

describe('AdminMenuPage', () => {
  it('lists only the groups the user may see, with live rows and inert soon rows', async () => {
    signIn([ADMIN_PERMISSIONS.ordersView]);
    const { container } = render(<AdminMenuPage />);

    expect(screen.getByRole('heading', { level: 1, name: shell.menuPageTitle })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 2 }).map((node) => node.textContent)).toEqual([
      nav.groups.orders,
      shell.menuPageAccount,
    ]);

    const orders = screen.getByRole('region', { name: nav.groups.orders });
    expect(within(orders).getByRole('link', { name: nav.sheetItems.allOrders })).toHaveAttribute(
      'href',
      '/admin/orders',
    );
    const soon = within(orders).getByText(nav.sheetItems.abandonedCarts).closest('[data-soon]');
    expect(soon).toHaveAttribute('aria-disabled', 'true');
    expect(soon).toHaveTextContent(nav.soon);
    expect(soon?.tagName).toBe('SPAN');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows every group to a super admin', () => {
    signIn(Object.values(ADMIN_PERMISSIONS), [ROLES.superAdmin, ROLES.developer]);
    render(<AdminMenuPage />);

    expect(screen.getAllByRole('heading', { level: 2 }).map((node) => node.textContent)).toEqual([
      nav.groups.overview,
      nav.groups.books,
      nav.groups.orders,
      nav.groups.offers,
      nav.groups.people,
      nav.groups.content,
      nav.groups.packages,
      nav.groups.settings,
      shell.menuPageAccount,
    ]);
  });

  it('links to the store and signs out from the account group', () => {
    signIn([]);
    render(<AdminMenuPage />);

    expect(screen.getByRole('link', { name: shell.viewStore })).toHaveAttribute('href', '/');
    fireEvent.click(screen.getByRole('button', { name: shell.logout }));
    expect(session.logout).toHaveBeenCalledTimes(1);
  });
});
