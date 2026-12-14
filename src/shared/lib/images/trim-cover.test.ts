import { describe, expect, it } from 'vitest';

import { trimCover } from './trim-cover';

const base = 'https://res.cloudinary.com/demo/image/upload/';

describe('trimCover', () => {
  it('asks Cloudinary to cut the transparent margins, once', () => {
    const trimmed = `${base}e_trim:10:00000000/covers/a`;

    expect(trimCover(`${base}covers/a`)).toBe(trimmed);
    expect(trimCover(trimmed)).toBe(trimmed);
  });

  it('leaves any other address alone', () => {
    expect(trimCover('/cover.jpg')).toBe('/cover.jpg');
  });
});
