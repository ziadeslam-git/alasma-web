import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  BOOK_DETAILS_CACHE_TAG,
  CATALOG_CACHE_TAGS,
  BEST_SELLERS_CACHE_TAG,
} from '@/modules/catalog';
import { HOME_CACHE_TAGS } from '@/modules/home';
import { PAGE_CACHE_TAG } from '@/modules/pages';
import { PACKAGES_CACHE_TAG } from '@/modules/publishing';
import { SITEMAP_CACHE_TAG } from '@/modules/seo-site';
import { server } from '@/mocks/server';
import {
  getStorefrontResource,
  getStorefrontTags,
} from '@/shared/lib/revalidation/storefront-tags';

import { POST } from './route';

const revalidateTag = vi.hoisted(() => vi.fn());

vi.mock('next/cache', () => ({ revalidateTag }));

const ME = 'http://127.0.0.1:5198/api/v1/me';

const call = (resource: unknown, authorization: string | null = 'Bearer t') =>
  POST(
    new Request('http://localhost/revalidate', {
      body: JSON.stringify({ resource }),
      headers: authorization ? { authorization } : {},
      method: 'POST',
    }),
  );

const asRoles = (roles: string[]) => server.use(http.get(ME, () => HttpResponse.json({ roles })));

describe('POST /revalidate', () => {
  beforeEach(() => revalidateTag.mockClear());

  it('expires the tags of the resource for a staff token', async () => {
    asRoles(['Admin']);

    expect((await call('books')).status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledWith('books', { expire: 0 });
    expect(revalidateTag).toHaveBeenCalledTimes(getStorefrontTags('books').length);
  });

  it('refuses a caller without a token, with a bad token, or who is only a customer', async () => {
    expect((await call('books', null)).status).toBe(401);

    server.use(http.get(ME, () => new HttpResponse(null, { status: 401 })));
    expect((await call('books')).status).toBe(401);

    asRoles(['Customer']);
    expect((await call('books')).status).toBe(403);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('never takes a tag from the caller', async () => {
    expect((await call('feature-flags')).status).toBe(400);
    expect((await call('constructor')).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('reaches every cache tag the storefront modules use', () => {
    const reachable = new Set(
      [
        'banners',
        'books',
        'bundles',
        'events',
        'home-sections',
        'packages',
        'pages',
        'quotes',
        'stores',
        'reviews',
      ].flatMap((resource) => [...getStorefrontTags(resource)]),
    );
    const used = [
      BOOK_DETAILS_CACHE_TAG,
      BEST_SELLERS_CACHE_TAG,
      PAGE_CACHE_TAG,
      PACKAGES_CACHE_TAG,
      SITEMAP_CACHE_TAG,
      ...Object.values(CATALOG_CACHE_TAGS),
      ...Object.values(HOME_CACHE_TAGS),
      'authors',
      'books:discounted',
      'bundles',
      'reviews',
    ];

    expect(used.filter((tag) => !reachable.has(tag))).toEqual([]);
  });

  it('reads the resource from an admin path only', () => {
    expect(getStorefrontResource('/api/v1/admin/books/5/price')).toBe('books');
    expect(getStorefrontResource('/api/v1/admin/coupons')).toBeNull();
    expect(getStorefrontResource('/api/v1/me/cart')).toBeNull();
  });
});
