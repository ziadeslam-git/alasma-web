import { describe, expect, it } from 'vitest';

import { joinName, toNameParts } from './name-parts';

describe('name parts', () => {
  it('uses firstName and lastName when the API sends them', () => {
    expect(toNameParts({ firstName: 'أحمد', fullName: 'أحمد محمد', lastName: 'محمد' })).toEqual({
      firstName: 'أحمد',
      lastName: 'محمد',
    });
  });

  it('splits an older account that has only a full name', () => {
    expect(toNameParts({ fullName: 'أحمد محمد علي' })).toEqual({
      firstName: 'أحمد',
      lastName: 'محمد علي',
    });
    expect(toNameParts({ firstName: null, fullName: 'مريم', lastName: null })).toEqual({
      firstName: 'مريم',
      lastName: '',
    });
  });

  it('joins the boxes with one space and skips an empty one', () => {
    expect(joinName({ firstName: ' أحمد ', lastName: ' محمد ' })).toBe('أحمد محمد');
    expect(joinName({ firstName: 'مريم', lastName: '' })).toBe('مريم');
  });
});
