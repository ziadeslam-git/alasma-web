import { revalidateTag } from 'next/cache';

import { hasStaffRole } from '@/shared/config/admin-permissions';
import { createServerClient } from '@/shared/lib/api';
import { getStorefrontTags } from '@/shared/lib/revalidation/storefront-tags';

const NO_STORE = { 'cache-control': 'no-store' };

const answer = (status: number) => new Response(null, { headers: NO_STORE, status });

// The dashboard calls this after a successful write. There is no shared secret (the browser could not keep one): the
// caller sends its own access token and the API decides who that is.
export async function POST(request: Request): Promise<Response> {
  const authorization = request.headers.get('authorization');

  if (!authorization?.startsWith('Bearer ')) return answer(401);

  const body = (await request.json().catch(() => null)) as { resource?: unknown } | null;
  const tags = typeof body?.resource === 'string' ? getStorefrontTags(body.resource) : [];

  if (tags.length === 0) return answer(400);

  const me = await createServerClient()
    .GET('/api/v1/me', { cache: 'no-store', headers: { Authorization: authorization } })
    .catch(() => null);

  if (!me) return answer(502);
  if (!me.data) return answer(401);
  if (!hasStaffRole(me.data.roles)) return answer(403);

  // Expire at once: the owner opens the store right after saving and must not get the old copy.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });

  return answer(204);
}
