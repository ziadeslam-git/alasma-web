import { describe, expect, it, vi } from 'vitest';

import { fetchAllRows, toCsv } from './csv';

describe('toCsv', () => {
  it('quotes commas, quotes and new lines, and starts with a byte order mark', () => {
    const text = toCsv([['a,b', 'say "hi"', 'x\ny', 5]]);

    expect(text.charCodeAt(0)).toBe(0xfeff);
    expect(text.slice(1)).toBe('"a,b","say ""hi""","x\ny",5');
  });

  it('keeps a typed formula as text', () => {
    expect(toCsv([['=1+1', -2]]).slice(1)).toBe("'=1+1,-2");
  });
});

describe('fetchAllRows', () => {
  it('asks for every page', async () => {
    const fetchPage = vi.fn(async (page: number) => ({ items: [page], totalPages: 3 }));

    await expect(fetchAllRows(fetchPage)).resolves.toEqual([1, 2, 3]);
  });
});
