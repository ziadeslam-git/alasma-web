import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';

import { ReserveNowButton } from './reserve-now-button';

const mocks = vi.hoisted(() => ({ create: vi.fn(), user: null as { email: string } | null }));

vi.mock('@/modules/auth', () => ({
  useAuth: () => ({ status: mocks.user ? 'authenticated' : 'anonymous', user: mocks.user }),
}));
vi.mock('../api/reservation-requests-api', () => ({ createReservationRequest: mocks.create }));

const text = messages.reservationRequests;

async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: text.reserveNow }));
  await user.type(screen.getByLabelText(new RegExp(text.name)), 'Dana');
  await user.type(screen.getByLabelText(new RegExp(text.email)), 'dana@example.com');
}

describe('ReserveNowButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user = null;
    mocks.create.mockResolvedValue(undefined);
  });

  it('lets a guest send the form and shows the confirmation', async () => {
    const user = userEvent.setup();
    render(<ReserveNowButton bookId={7} title="Book" />);
    await fill(user);

    await user.click(screen.getByRole('button', { name: text.submit }));

    await waitFor(() =>
      expect(mocks.create).toHaveBeenCalledWith(7, {
        email: 'dana@example.com',
        name: 'Dana',
        phone: '',
        quantity: 1,
      }),
    );
    expect(await screen.findByText(text.success.replace('{title}', 'Book'))).toBeInTheDocument();
  });

  it('asks for a valid email before calling the API', async () => {
    const user = userEvent.setup();
    render(<ReserveNowButton bookId={7} title="Book" />);
    await user.click(screen.getByRole('button', { name: text.reserveNow }));
    await user.type(screen.getByLabelText(new RegExp(text.name)), 'Dana');

    await user.click(screen.getByRole('button', { name: text.submit }));

    expect(screen.getByRole('alert')).toHaveTextContent(text.errors.email);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('says so when the same email already has an open request (409)', async () => {
    mocks.create.mockRejectedValue(
      new ApiError({ code: 'reservation_request_exists', kind: 'problem', status: 409 }),
    );
    const user = userEvent.setup();
    render(<ReserveNowButton bookId={7} title="Book" />);
    await fill(user);

    await user.click(screen.getByRole('button', { name: text.submit }));

    expect(await screen.findByRole('alert')).toHaveTextContent(text.errors.exists);
  });
});
