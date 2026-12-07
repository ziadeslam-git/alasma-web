import { getStorefrontResource, REVALIDATE_PATH } from '@/shared/lib/revalidation/storefront-tags';

import { sessionStore } from '../session/session-store';

type Exchange = { request: Request; response: Response };

// After a successful admin write, ask the Next server to drop the cached public data it changed. Not awaited and never
// an error for the user: the write is already saved, and the cache still expires on its own.
export const storefrontRefresh = {
  onResponse({ request, response }: Exchange): undefined {
    if (!response.ok || request.method === 'GET') return;

    const resource = getStorefrontResource(new URL(request.url).pathname);
    const token = sessionStore.getAccessToken();

    if (!resource || !token) return;

    void fetch(REVALIDATE_PATH, {
      body: JSON.stringify({ resource }),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      keepalive: true,
      method: 'POST',
    }).catch(() => undefined);
  },
};
