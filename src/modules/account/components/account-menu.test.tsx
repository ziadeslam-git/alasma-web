import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { axe } from '@/test/axe';

import { AccountMenu } from './account-menu';

const auth = vi.hoisted(() => ({
  status: 'authenticated',
  user: { email: 'customer@example.test', fullName: 'Test Customer', roles: ['Customer'] } as {
    email: string;
    fullName: string;
    roles: string[];
  } | null,
  logout: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/modules/auth', () => ({ useAuth: () => auth }));

describe('AccountMenu', () => {
  beforeEach(() => {
    auth.status = 'authenticated';
    auth.user = { email: 'customer@example.test', fullName: 'Test Customer', roles: ['Customer'] };
    auth.logout.mockClear();
  });

  it('shows the avatar that leads to login for guests (Task 58)', () => {
    auth.status = 'anonymous';
    auth.user = null;
    render(<AccountMenu />);
    expect(screen.getByRole('link', { name: messages.site.header.login })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(screen.queryByRole('link', { name: messages.site.header.register })).toBeNull();
  });

  it('shows the avatar button named after the customer and no notifications bell (V2, Task 41)', () => {
    render(<AccountMenu />);

    expect(screen.getByRole('button', { name: 'Test Customer' })).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: new RegExp(messages.account.notifications) }),
    ).toBeNull();
  });

  it.each([
    ['SuperAdmin', true],
    ['Admin', true],
    ['Developer', true],
    ['Customer', false],
  ])('the dashboard link for a %s: %s', (role, isShown) => {
    auth.user = { email: 'customer@example.test', fullName: 'Test Customer', roles: [role] };
    render(<AccountMenu />);
    const link = screen.queryByRole('link', { name: messages.account.dashboard });
    if (isShown) expect(link).toHaveAttribute('href', '/admin');
    else expect(link).toBeNull();
  });

  it('shows no dashboard link to a guest', () => {
    auth.status = 'anonymous';
    auth.user = null;
    render(<AccountMenu />);
    expect(screen.queryByRole('link', { name: messages.account.dashboard })).toBeNull();
  });

  it('opens a card under the avatar with who is signed in, the live account pages and a quiet sign-out', async () => {
    const user = userEvent.setup();
    const { container } = render(<AccountMenu />);
    const avatar = screen.getByRole('button', { name: 'Test Customer' });
    await user.click(avatar);
    expect(avatar).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('dialog')).toBeNull();
    const menu = within(screen.getByRole('navigation', { name: messages.account.navigation }));
    expect(screen.getByText('customer@example.test')).toBeInTheDocument();
    for (const [name, href] of [
      [messages.account.title, '/account'],
      [messages.account.orders, '/account/orders'],
      [messages.account.addresses, '/account/addresses'],
      [messages.account.myBooks, '/account/my-books'],
      [messages.account.wishlist, '/account/wishlist'],
    ] as const)
      expect(menu.getByRole('link', { name })).toHaveAttribute('href', href);
    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: messages.account.logout }));
    expect(auth.logout).toHaveBeenCalledOnce();
    expect(avatar).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape with the focus back on the avatar, and on a press outside', async () => {
    const user = userEvent.setup();
    render(<AccountMenu />);
    const avatar = screen.getByRole('button', { name: 'Test Customer' });

    await user.click(avatar);
    await user.keyboard('{Escape}');
    expect(avatar).toHaveAttribute('aria-expanded', 'false');
    expect(avatar).toHaveFocus();

    await user.click(avatar);
    await user.click(document.body);
    expect(avatar).toHaveAttribute('aria-expanded', 'false');
  });

  it('is a bottom sheet dialog on a phone, with the same items', async () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      addEventListener: () => undefined,
      matches: query.includes('1000px'),
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
    try {
      const user = userEvent.setup();
      render(<AccountMenu />);
      await user.click(screen.getByRole('button', { name: 'Test Customer' }));
      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('link', { name: messages.account.orders })).toHaveAttribute(
        'href',
        '/account/orders',
      );
      expect(
        within(dialog).getByRole('button', { name: messages.account.logout }),
      ).toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });
});
