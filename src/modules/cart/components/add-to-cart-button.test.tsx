import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { CART_CHANGED_EVENT } from '../cart-events';
import { AddToCartButton } from './add-to-cart-button';

const mocks = vi.hoisted(() => ({
  status: 'anonymous',
  push: vi.fn(),
  show: vi.fn(),
  add: vi.fn(),
  addBundle: vi.fn(),
}));
vi.mock('@/modules/auth', () => ({ useAuth: () => ({ status: mocks.status }) }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/books/example',
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock('@/shared/ui/toast', () => ({ useToast: () => ({ show: mocks.show }) }));
vi.mock('../api/cart-api', () => ({ addBook: mocks.add, addBundle: mocks.addBundle }));

describe('AddToCartButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.status = 'anonymous';
  });
  it('redirects anonymous visitors to login with a return path', async () => {
    render(<AddToCartButton bookId={1} title="Book" />);
    await userEvent.click(screen.getByRole('button'));
    expect(mocks.push).toHaveBeenCalledWith('/login?next=%2Fbooks%2Fexample');
    expect(mocks.add).not.toHaveBeenCalled();
  });
  it('announces success and updates the mini cart', async () => {
    mocks.status = 'authenticated';
    mocks.add.mockResolvedValue(undefined);
    const changed = vi.fn();
    window.addEventListener(CART_CHANGED_EVENT, changed);
    render(<AddToCartButton bookId={1} title="Book" />);
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() =>
      expect(mocks.show).toHaveBeenCalledWith(
        messages.cart.added,
        expect.objectContaining({ kind: 'success' }),
      ),
    );
    expect(changed).toHaveBeenCalledOnce();
    window.removeEventListener(CART_CHANGED_EVENT, changed);
  });
  it('adds a bundle by its id with the visible text as the button name', async () => {
    mocks.status = 'authenticated';
    mocks.addBundle.mockResolvedValue(undefined);
    render(
      <AddToCartButton bundleId={5} title="Bundle">
        {messages.offers.addBundle}
      </AddToCartButton>,
    );
    await userEvent.click(screen.getByRole('button', { name: messages.offers.addBundle }));
    await waitFor(() => expect(mocks.addBundle).toHaveBeenCalledWith(5, 1));
    expect(mocks.add).not.toHaveBeenCalled();
  });
  it('buy now adds the chosen quantity and opens checkout', async () => {
    mocks.status = 'authenticated';
    mocks.add.mockResolvedValue(undefined);
    render(<AddToCartButton bookId={1} buyNow quantity={3} title="Book" />);
    await userEvent.click(
      screen.getByRole('button', { name: messages.catalog.detail.actions.buyNow }),
    );
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/checkout'));
    expect(mocks.add).toHaveBeenCalledWith(1, 3);
  });
  it('includes the available quantity on a stock error', async () => {
    mocks.status = 'authenticated';
    mocks.add.mockRejectedValue(
      new ApiError({
        kind: 'problem',
        status: 409,
        code: 'stock_insufficient',
        availableQuantity: 2,
      }),
    );
    render(<AddToCartButton bookId={1} title="Book" />);
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() =>
      expect(mocks.show).toHaveBeenCalledWith(
        expect.stringContaining('2'),
        expect.objectContaining({ kind: 'error' }),
      ),
    );
  });
  it('shows the confirmation state with an inert resend action', async () => {
    mocks.status = 'authenticated';
    mocks.add.mockRejectedValue(
      new ApiError({ kind: 'problem', status: 403, code: 'email_not_confirmed' }),
    );
    const { container } = render(<AddToCartButton bookId={1} title="Book" />);
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByText(messages.account.unconfirmed)).toBeVisible());
    // Task 76: the resend link is hidden (not dimmed) until its feature is live; the banner text stays
    expect(container.querySelector('[data-feature="resend-confirmation"]')).toBeNull();
    expect(screen.queryByText(messages.account.resend)).toBeNull();
  });
});
