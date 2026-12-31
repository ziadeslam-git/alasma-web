import { describe, expect, it } from 'vitest';

import { cairoDayInstant } from './cairo-instant';

describe('cairoDayInstant', () => {
  it('uses the winter offset', () => {
    expect(cairoDayInstant('2026-12-28', 'start')).toBe('2026-12-27T22:00:00.000Z');
    expect(cairoDayInstant('2026-12-28', 'end')).toBe('2026-12-28T21:59:59.000Z');
  });

  it('uses the summer offset', () => {
    expect(cairoDayInstant('2026-07-01', 'start')).toBe('2026-06-30T21:00:00.000Z');
    expect(cairoDayInstant('2026-07-01', 'end')).toBe('2026-07-01T20:59:59.000Z');
  });
});
