import { afterEach, describe, expect, it } from 'vitest';

import { currentReturnPath } from './return-path';

afterEach(() => window.history.replaceState(null, '', '/'));

describe('currentReturnPath', () => {
  it('keeps the query string so the visitor returns to the same view', () => {
    window.history.replaceState(null, '', '/account/orders?page=2&order=o-1');

    expect(currentReturnPath('/')).toBe('/account/orders?page=2&order=o-1');
  });

  it('is the bare path when there is no query', () => {
    window.history.replaceState(null, '', '/cart');

    expect(currentReturnPath('/')).toBe('/cart');
  });
});
