import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { Countdown } from './countdown';

describe('Countdown', () => {
  afterEach(() => vi.useRealTimers());

  it('counts down to the end and then leaves', () => {
    vi.useFakeTimers({ now: new Date('2026-12-01T00:00:00Z') });
    render(<Countdown endsAt="2026-12-02T01:01:05Z" />);
    act(() => void vi.advanceTimersByTime(1000));

    expect(screen.getByRole('timer', { name: messages.countdown.label })).toHaveTextContent(
      `01${messages.countdown.days}01${messages.countdown.hours}01${messages.countdown.minutes}04`,
    );

    act(() => void vi.advanceTimersByTime(2 * 86_400_000));

    expect(screen.queryByRole('timer')).toBeNull();
  });
});
