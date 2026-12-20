import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { SLOW_HINT_MS, SubmitButton } from './submit-button';

const text = messages.auth;

afterEach(() => vi.useRealTimers());

describe('SubmitButton', () => {
  it('sends nothing while busy, answers a click with the calm hint, then asks to check the connection', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onSubmit = vi.fn();

    render(
      <SubmitButton isSubmitting onSubmit={onSubmit}>
        دخول
      </SubmitButton>,
    );

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime, pointerEventsCheck: 0 });

    // pointer-events:none on the busy button sends the real click to the wrapper around it.
    await user.click(screen.getByRole('button').parentElement as HTMLElement);

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(text.calmDown);

    act(() => {
      vi.advanceTimersByTime(SLOW_HINT_MS);
    });

    expect(screen.getByRole('status')).toHaveTextContent(text.slowConnection);
  });

  it('shows the connection hint after 20 seconds and no hint when idle', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <SubmitButton isSubmitting={false} onSubmit={() => {}}>
        دخول
      </SubmitButton>,
    );

    expect(screen.queryByRole('status')).toBeNull();

    rerender(
      <SubmitButton isSubmitting onSubmit={() => {}}>
        دخول
      </SubmitButton>,
    );
    act(() => {
      vi.advanceTimersByTime(SLOW_HINT_MS);
    });

    expect(screen.getByRole('status')).toHaveTextContent(text.slowConnection);

    rerender(
      <SubmitButton isSubmitting={false} onSubmit={() => {}}>
        دخول
      </SubmitButton>,
    );

    expect(screen.queryByRole('status')).toBeNull();
  });
});
