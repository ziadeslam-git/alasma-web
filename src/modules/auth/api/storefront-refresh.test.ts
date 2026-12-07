import { afterEach, describe, expect, it, vi } from 'vitest';

import { sessionStore } from '../session/session-store';
import { storefrontRefresh } from './storefront-refresh';

const exchange = (method: string, path: string, status = 200) => ({
  request: new Request(`http://localhost${path}`, { method }),
  response: new Response(null, { status }),
});

describe('storefrontRefresh', () => {
  const send = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    send.mockClear();
  });

  const signedIn = () => {
    vi.spyOn(sessionStore, 'getAccessToken').mockReturnValue('token');
    vi.stubGlobal('fetch', send);
  };

  it('asks for a refresh after a successful catalog write', () => {
    signedIn();
    storefrontRefresh.onResponse(exchange('PUT', '/api/v1/admin/books/5'));

    expect(send).toHaveBeenCalledWith(
      '/revalidate',
      expect.objectContaining({ body: '{"resource":"books"}', method: 'POST' }),
    );
  });

  it('stays quiet for reads, failures and resources the store does not cache', () => {
    signedIn();
    storefrontRefresh.onResponse(exchange('GET', '/api/v1/admin/books'));
    storefrontRefresh.onResponse(exchange('POST', '/api/v1/admin/books', 409));
    storefrontRefresh.onResponse(exchange('POST', '/api/v1/admin/coupons', 201));

    expect(send).not.toHaveBeenCalled();
  });
});
