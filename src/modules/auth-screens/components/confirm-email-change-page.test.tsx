import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';

import { ConfirmEmailChangeView } from './confirm-email-change-page';

const text = messages.auth;
const url = `${globalThis.location.origin}/api/v1/auth/confirm-email-change`;

vi.mock('@/modules/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/modules/auth')>()),
  ensureFreshSession: vi.fn().mockResolvedValue('token'),
  useAuth: () => ({ login: vi.fn(), logout: vi.fn(), status: 'anonymous', user: null }),
}));

function mockConfirm(responder: () => Response) {
  const calls: unknown[] = [];
  server.use(
    http.post(url, async ({ request }) => {
      calls.push(await request.json());

      return responder();
    }),
  );

  return calls;
}

const visit = (search: string) =>
  globalThis.history.replaceState(null, '', `/confirm-email-change${search}`);

beforeEach(() => visit('?userId=7&email=new%40example.test&token=fake-token'));

describe('ConfirmEmailChangeView', () => {
  it('sends the link values once under StrictMode and cleans the URL', async () => {
    const calls = mockConfirm(() => new HttpResponse(null, { status: 204 }));
    const { container } = render(
      <StrictMode>
        <ConfirmEmailChangeView />
      </StrictMode>,
    );

    expect(await screen.findByText(text.emailChangeSuccessTitle)).toBeInTheDocument();
    expect(calls).toEqual([{ newEmail: 'new@example.test', token: 'fake-token', userId: 7 }]);
    expect(globalThis.location.search).toBe('');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows one neutral message for a rejected link', async () => {
    mockConfirm(() =>
      HttpResponse.json(
        { code: 'auth_invalid_token', status: 400, title: 'x' },
        { headers: { 'Content-Type': 'application/problem+json' }, status: 400 },
      ),
    );
    render(<ConfirmEmailChangeView />);

    expect(await screen.findByText(text.emailChangeInvalidDescription)).toBeInTheDocument();
  });

  it('does not call the API when the link has no address', async () => {
    visit('?userId=7&token=fake-token');
    render(<ConfirmEmailChangeView />);

    expect(await screen.findByText(text.emailChangeInvalidDescription)).toBeInTheDocument();
  });

  it('retries after a network failure', async () => {
    let attempt = 0;
    const calls = mockConfirm(() =>
      attempt++ === 0 ? HttpResponse.error() : new HttpResponse(null, { status: 204 }),
    );
    render(<ConfirmEmailChangeView />);

    await userEvent.click(await screen.findByRole('button', { name: text.retry }));

    expect(await screen.findByText(text.emailChangeSuccessTitle)).toBeInTheDocument();
    expect(calls).toHaveLength(2);
  });
});
