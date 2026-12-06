import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

const auth = vi.hoisted(() => ({
  status: 'authenticated' as 'anonymous' | 'authenticated' | 'loading',
  user: { roles: ['Customer'] } as { roles: string[] } | null,
}));
vi.mock('@/modules/auth', () => ({ useAuth: () => auth }));

import { MenuDashboardLink } from './menu-dashboard-link';

describe('MenuDashboardLink', () => {
  beforeEach(() => {
    auth.status = 'authenticated';
    auth.user = { roles: ['Customer'] };
  });

  it.each(['SuperAdmin', 'Admin', 'Developer'])('links a %s to /admin', (role) => {
    auth.user = { roles: [role] };
    render(<MenuDashboardLink />);
    expect(screen.getByRole('link', { name: messages.account.dashboard })).toHaveAttribute(
      'href',
      '/admin',
    );
  });

  it('shows nothing to a customer', () => {
    const { container } = render(<MenuDashboardLink />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each(['anonymous', 'loading'] as const)('shows nothing while %s', (status) => {
    auth.status = status;
    auth.user = null;
    const { container } = render(<MenuDashboardLink />);
    expect(container).toBeEmptyDOMElement();
  });
});
