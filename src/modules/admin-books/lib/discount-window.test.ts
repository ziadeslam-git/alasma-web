import { describe, expect, it } from 'vitest';

import {
  endOfCairoDay,
  isWindowInvalid,
  startOfCairoDay,
  toCairoDay,
  windowFromBook,
  windowToBody,
} from './discount-window';

describe('discount window', () => {
  it('starts a winter day at 00:00 Cairo (UTC+2) and ends it at 23:59:59', () => {
    expect(startOfCairoDay('2026-12-10')).toBe('2026-12-09T22:00:00.000Z');
    expect(endOfCairoDay('2026-12-31')).toBe('2026-12-31T21:59:59.000Z');
  });

  it('follows the summer offset (UTC+3)', () => {
    expect(startOfCairoDay('2026-07-01')).toBe('2026-06-30T21:00:00.000Z');
  });

  it('turns an instant back into the Cairo day, whatever the browser zone is', () => {
    expect(toCairoDay('2026-12-09T22:30:00Z')).toBe('2026-12-10');
    expect(toCairoDay(null)).toBe('');
    expect(windowFromBook({ discountStartsAt: '2026-12-09T22:00:00Z' })).toEqual({
      endsAt: '',
      startsAt: '2026-12-10',
    });
  });

  it('sends null for an empty side and flags an end before the start', () => {
    expect(windowToBody({ endsAt: '', startsAt: '' })).toEqual({
      discountEndsAt: null,
      discountStartsAt: null,
    });
    expect(isWindowInvalid({ endsAt: '2026-12-01', startsAt: '2026-12-02' })).toBe(true);
    expect(isWindowInvalid({ endsAt: '2026-12-02', startsAt: '2026-12-02' })).toBe(false);
  });
});
