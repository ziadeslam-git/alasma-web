import { describe, expect, it } from 'vitest';

import {
  buildBannerForm,
  fromDateInputValue,
  isBannerLinkShape,
  moveBannerId,
  moveBannerTo,
  toDateInputValue,
} from './banner-form';

describe('isBannerLinkShape', () => {
  it('accepts no link, an internal path and an https address', () => {
    expect(isBannerLinkShape('')).toBe(true);
    expect(isBannerLinkShape('/books')).toBe(true);
    expect(isBannerLinkShape('https://alasma.example/books')).toBe(true);
  });

  it('rejects http, javascript, protocol-relative and spaced links', () => {
    expect(isBannerLinkShape('http://alasma.example')).toBe(false);
    expect(isBannerLinkShape('javascript:alert(1)')).toBe(false);
    expect(isBannerLinkShape('//evil.test')).toBe(false);
    expect(isBannerLinkShape('/a b')).toBe(false);
    expect(isBannerLinkShape('books')).toBe(false);
  });
});

describe('dates', () => {
  it('reads the Cairo day of an instant and builds start and end of day', () => {
    expect(toDateInputValue('2026-10-31T22:30:00Z')).toBe('2026-11-01');
    expect(toDateInputValue(null)).toBe('');
    expect(fromDateInputValue('2026-10-05', 'start')).toBe('2026-10-05T00:00:00+02:00');
    expect(fromDateInputValue('2026-10-05', 'end')).toBe('2026-10-05T22:00:00+02:00');
  });
});

describe('buildBannerForm', () => {
  it('sends an emptied date as an empty value on edit and omits it on create', () => {
    const base = { from: '', image: null, isActive: true, link: '', title: ' x ', to: '' };
    const edit = buildBannerForm(base, {
      endsAt: '2026-10-31T10:00:00Z',
      placement: 'home',
      startsAt: null,
    });
    const create = buildBannerForm(base);

    expect(edit.get('endsAt')).toBe('');
    expect(edit.get('title')).toBe('x');
    expect(create.has('endsAt')).toBe(false);
    expect(create.get('placement')).toBe('home');
  });

  it('keeps the stored instant when the day is unchanged', () => {
    const form = buildBannerForm(
      { from: '2026-10-01', image: null, isActive: true, link: '', title: 'x', to: '' },
      { endsAt: null, placement: 'home', startsAt: '2026-10-01T09:15:00Z' },
    );

    expect(form.get('startsAt')).toBe('2026-10-01T09:15:00Z');
  });
});

describe('ordering', () => {
  it('moves one step and stops at the ends', () => {
    expect(moveBannerId([1, 2, 3], 1, 1)).toEqual([2, 1, 3]);
    expect(moveBannerId([1, 2, 3], 3, -1)).toEqual([1, 3, 2]);

    const ids = [1, 2, 3];

    expect(moveBannerId(ids, 1, -1)).toBe(ids);
    expect(moveBannerId(ids, 3, 1)).toBe(ids);
  });

  it('moves a banner onto the place of another and keeps every id once', () => {
    expect(moveBannerTo([1, 2, 3], 3, 1)).toEqual([3, 1, 2]);
    expect(moveBannerTo([1, 2, 3], 1, 3)).toEqual([2, 3, 1]);

    const ids = [1, 2, 3];

    expect(moveBannerTo(ids, 2, 2)).toBe(ids);
    expect(moveBannerTo(ids, 9, 1)).toBe(ids);
  });
});
