import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';

import { UnsubscribeView } from './unsubscribe-view';

const copy = messages.newsletterUnsubscribe;
const ENDPOINT = '*/api/v1/newsletter/unsubscribe';

afterEach(() => globalThis.history.replaceState(null, '', '/'));

describe('UnsubscribeView', () => {
  it('posts the token only after the press, and clears it from the address', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post(ENDPOINT, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    globalThis.history.replaceState(null, '', '/newsletter/unsubscribe?token=abc');
    const { container } = render(<UnsubscribeView />);

    expect(globalThis.location.search).toBe('');
    expect(bodies).toEqual([]);
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('button', { name: copy.confirm }));

    expect(await screen.findByText(copy.done)).toBeInTheDocument();
    expect(bodies).toEqual([{ token: 'abc' }]);
  });

  it('says the link is invalid without a token', async () => {
    render(<UnsubscribeView />);

    await userEvent.click(screen.getByRole('button', { name: copy.confirm }));

    expect(screen.getByText(copy.invalid)).toBeInTheDocument();
  });
});
