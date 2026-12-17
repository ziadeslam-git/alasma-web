import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { FeatureFlagsProvider, resolveFeatureFlags } from '@/shared/config/feature-flags';
import { ApiError } from '@/shared/lib/api';
import { axe } from '@/test/axe';

import { resetStockAlerts } from '../state/stock-alerts-store';
import { NotifyMeButton } from './notify-me-button';

const mocks = vi.hoisted(() => ({
  status: 'anonymous',
  push: vi.fn(),
  show: vi.fn(),
  ids: vi.fn(),
  request: vi.fn(),
  cancel: vi.fn(),
}));

vi.mock('@/modules/auth', () => ({ useAuth: () => ({ status: mocks.status }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock('@/shared/ui/toast', () => ({ useToast: () => ({ show: mocks.show }) }));
vi.mock('../api/stock-alerts-api', () => ({
  getStockAlertIds: mocks.ids,
  requestStockAlert: mocks.request,
  cancelStockAlert: mocks.cancel,
}));

const text = messages.stockAlerts;
const askLabel = text.requestLabel.replace('{title}', 'Book');
const cancelLabel = text.cancelLabel.replace('{title}', 'Book');

describe('NotifyMeButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStockAlerts();
    mocks.status = 'anonymous';
    mocks.ids.mockResolvedValue([]);
    mocks.request.mockResolvedValue(undefined);
    mocks.cancel.mockResolvedValue(undefined);
    window.history.pushState({}, '', '/books/example');
  });

  it('sends a visitor to sign in and back to the same book, without calling the API', async () => {
    render(<NotifyMeButton bookId={7} title="Book" />);

    await userEvent.click(screen.getByRole('button', { name: askLabel }));

    expect(mocks.push).toHaveBeenCalledWith(`/login?next=${encodeURIComponent('/books/example')}`);
    expect(mocks.request).not.toHaveBeenCalled();
    expect(mocks.ids).not.toHaveBeenCalled();
  });

  it('paints a book the customer already asked about as pressed once the ids arrive', async () => {
    mocks.status = 'authenticated';
    mocks.ids.mockResolvedValue([7]);
    render(<NotifyMeButton bookId={7} title="Book" />);

    const button = await screen.findByRole('button', { name: cancelLabel });

    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveTextContent(text.asked);
  });

  it('registers the wish, confirms it, and cancels it with a second press', async () => {
    mocks.status = 'authenticated';
    render(<NotifyMeButton bookId={7} title="Book" />);
    await waitFor(() => expect(screen.getByRole('button', { name: askLabel })).toBeEnabled());

    await userEvent.click(screen.getByRole('button', { name: askLabel }));

    await waitFor(() => expect(mocks.request).toHaveBeenCalledWith(7));
    expect(mocks.show).toHaveBeenCalledWith(
      text.requested.replace('{title}', 'Book'),
      expect.objectContaining({ kind: 'success' }),
    );
    await waitFor(() => expect(screen.getByRole('button', { name: cancelLabel })).toBeEnabled());

    await userEvent.click(screen.getByRole('button', { name: cancelLabel }));

    await waitFor(() => expect(mocks.cancel).toHaveBeenCalledWith(7));
    expect(screen.getByRole('button', { name: askLabel })).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps the request when the API says it is already open (409 stock_alert_exists)', async () => {
    mocks.status = 'authenticated';
    mocks.request.mockRejectedValue(
      new ApiError({ kind: 'problem', status: 409, code: 'stock_alert_exists' }),
    );
    render(<NotifyMeButton bookId={7} title="Book" />);
    await waitFor(() => expect(screen.getByRole('button', { name: askLabel })).toBeEnabled());

    await userEvent.click(screen.getByRole('button', { name: askLabel }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: cancelLabel })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
    expect(mocks.show).not.toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ kind: 'error' }),
    );
  });

  it('rolls back and shows the Arabic message when the book is in stock (422 stock_alert_book_in_stock)', async () => {
    mocks.status = 'authenticated';
    mocks.request.mockRejectedValue(
      new ApiError({ kind: 'problem', status: 422, code: 'stock_alert_book_in_stock' }),
    );
    render(<NotifyMeButton bookId={7} title="Book" />);
    await waitFor(() => expect(screen.getByRole('button', { name: askLabel })).toBeEnabled());

    await userEvent.click(screen.getByRole('button', { name: askLabel }));

    await waitFor(() =>
      expect(mocks.show).toHaveBeenCalledWith(
        messages.apiErrors.codes.stock_alert_book_in_stock,
        expect.objectContaining({ kind: 'error' }),
      ),
    );
    expect(screen.getByRole('button', { name: askLabel })).toHaveAttribute('aria-pressed', 'false');
  });

  it('uses the generic text for a failure that is not an API error', async () => {
    mocks.status = 'authenticated';
    mocks.request.mockRejectedValue(new Error('offline'));
    render(<NotifyMeButton bookId={7} title="Book" />);
    await waitFor(() => expect(screen.getByRole('button', { name: askLabel })).toBeEnabled());

    await userEvent.click(screen.getByRole('button', { name: askLabel }));

    await waitFor(() =>
      expect(mocks.show).toHaveBeenCalledWith(
        text.error,
        expect.objectContaining({ kind: 'error' }),
      ),
    );
  });

  it('renders nothing when the backend flag Catalog.StockAlerts is off', () => {
    const resolved = resolveFeatureFlags(['Catalog.Wishlist']);
    const { container } = render(
      <FeatureFlagsProvider value={resolved}>
        <NotifyMeButton bookId={7} title="Book" />
      </FeatureFlagsProvider>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('waits (disabled) while the session is loading, and has no axe violations', async () => {
    mocks.status = 'loading';
    const { container } = render(<NotifyMeButton bookId={7} title="Book" />);

    expect(screen.getByRole('button', { name: askLabel })).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
