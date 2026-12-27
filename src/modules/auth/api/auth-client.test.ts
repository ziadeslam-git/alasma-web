import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server } from '@/mocks/server';

import { DOWNLOAD_TIMEOUT_MS, getAdminDownloadApiClient, getApiClient } from './auth-client';

describe('getApiClient', () => {
  it('sends an X-Correlation-Id the API accepts on every customer request', async () => {
    const seen: (string | null)[] = [];

    server.use(
      http.get('*/api/v1/cart', ({ request }) => {
        seen.push(request.headers.get('X-Correlation-Id'));

        return HttpResponse.json({});
      }),
    );

    await getApiClient().GET('/api/v1/cart');
    await getApiClient().GET('/api/v1/cart');

    expect(seen).toHaveLength(2);
    for (const id of seen) expect(id).toMatch(/^[A-Za-z0-9_.-]{1,64}$/);
    expect(seen[0]).not.toBe(seen[1]);
  });
});

describe('getAdminDownloadApiClient', () => {
  it('waits 60 seconds (not the default 15) and still sends the correlation id', async () => {
    let id: string | null = null;

    server.use(
      http.get('*/api/v1/admin/orders/o-1/invoice.pdf', ({ request }) => {
        id = request.headers.get('X-Correlation-Id');

        return new HttpResponse('%PDF', { headers: { 'Content-Type': 'application/pdf' } });
      }),
    );

    const result = await getAdminDownloadApiClient().GET('/api/v1/admin/orders/{id}/invoice.pdf', {
      params: { path: { id: 'o-1' } },
      parseAs: 'blob',
    });

    expect(DOWNLOAD_TIMEOUT_MS).toBe(60_000);
    expect(id).not.toBeNull();
    expect(result.data?.type).toBe('application/pdf');
  });
});
