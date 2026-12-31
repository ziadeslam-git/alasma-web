import { describe, expect, it } from 'vitest';

import { EMPTY_PACKAGE_FORM, parsePrice, toRequest, validatePackage } from './package-form';
import { moveTo, shift } from './reorder';

describe('reorder helpers', () => {
  it('moves an id to the place of another (drag and drop)', () => {
    expect(moveTo([1, 2, 3, 4], 4, 2)).toEqual([1, 4, 2, 3]);
    expect(moveTo([1, 2, 3, 4], 1, 3)).toEqual([2, 3, 1, 4]);
  });

  it('keeps the same list for an unknown id or a drop on itself', () => {
    const ids = [1, 2, 3];

    expect(moveTo(ids, 9, 1)).toBe(ids);
    expect(moveTo(ids, 2, 2)).toBe(ids);
  });

  it('shifts one place and stops at the ends (keyboard and button alternative)', () => {
    expect(shift([1, 2, 3], 2, -1)).toEqual([2, 1, 3]);
    expect(shift([1, 2, 3], 2, 1)).toEqual([1, 3, 2]);
    expect(shift([1, 2, 3], 1, -1)).toEqual([1, 2, 3]);
    expect(shift([1, 2, 3], 3, 1)).toEqual([1, 2, 3]);
  });
});

describe('package form rules', () => {
  const valid = {
    ...EMPTY_PACKAGE_FORM,
    authorBoxText: 'نص',
    authorBoxTitle: 'عنوان',
    ctaText: 'اطلب',
    durationText: 'شهر',
    intro: 'مقدمة',
    price: '1500',
    sectionId: '2',
    title: 'الباقة',
  };

  it('parses the price without computing it', () => {
    expect(parsePrice('')).toBeNull();
    expect(parsePrice(' 12.5 ')).toBe(12.5);
    expect(parsePrice('0')).toBe(0);
    expect(parsePrice('-1')).toBe('invalid');
    expect(parsePrice('abc')).toBe('invalid');
  });

  it('needs a section, every text the API requires, and a price or a price note', () => {
    expect(validatePackage(EMPTY_PACKAGE_FORM)).toEqual({
      authorBoxText: 'required',
      authorBoxTitle: 'required',
      ctaText: 'required',
      durationText: 'required',
      intro: 'required',
      priceOrNote: true,
      section: true,
      title: 'required',
    });
    expect(validatePackage(valid)).toEqual({});
    expect(validatePackage({ ...valid, price: '', priceNote: 'تواصل معنا' })).toEqual({});
    expect(validatePackage({ ...valid, price: 'x' })).toEqual({ price: true });
    expect(validatePackage({ ...valid, ctaText: 'ا'.repeat(101) })).toEqual({ ctaText: 'tooLong' });
  });

  it('sends a price, or null plus the note when the price is empty', () => {
    expect(toRequest(valid)).toMatchObject({ price: 1500, priceNote: null, sectionId: 2 });
    expect(toRequest({ ...valid, price: '', priceNote: ' تواصل معنا ' })).toMatchObject({
      price: null,
      priceNote: 'تواصل معنا',
    });
  });
});
