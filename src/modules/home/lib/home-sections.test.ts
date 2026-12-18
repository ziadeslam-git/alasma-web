import { describe, expect, it } from 'vitest';

import { HOME_SECTION_KEYS, resolveHomeSections } from './home-sections';

describe('resolveHomeSections', () => {
  it('draws every section in the old order when the API gave nothing', () => {
    expect(resolveHomeSections(undefined)).toEqual([...HOME_SECTION_KEYS]);
  });

  it('follows the order the API sent and leaves the hidden ones out', () => {
    expect(resolveHomeSections(['best_sellers', 'banners'])).toEqual(['best_sellers', 'banners']);
  });

  it('skips unknown keys and draws a repeated key once', () => {
    expect(resolveHomeSections(['banners', 'mystery', 'banners'])).toEqual(['banners']);
  });

  it('draws nothing when the admin hid every section', () => {
    expect(resolveHomeSections([])).toEqual([]);
  });
});
