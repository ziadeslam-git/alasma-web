import { describe, expect, it } from 'vitest';

import { isEgyptianMobile, toLatinDigits } from './phone';

const toArabicDigits = (value: string, zero: number) =>
  value.replace(/\d/g, (digit) => String.fromCharCode(zero + Number(digit)));

describe('phone input', () => {
  it.each([0x0660, 0x06f0])('turns eastern digits (zero U+%i) into Latin ones', (zero) => {
    expect(toLatinDigits(toArabicDigits('01234567890', zero))).toBe('01234567890');
    expect(isEgyptianMobile(toArabicDigits('01012345678', zero))).toBe(true);
  });

  it.each(['01012345678', '+201012345678', '0020 101-234-5678'])('accepts %s', (value) => {
    expect(isEgyptianMobile(value)).toBe(true);
  });

  it.each(['', '123', '0101234567', '02012345678'])('refuses "%s"', (value) => {
    expect(isEgyptianMobile(value)).toBe(false);
  });
});
