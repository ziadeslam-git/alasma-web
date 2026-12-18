// Which cached public data an admin write can change. The key is the first segment after /api/v1/admin/. A resource
// that is not listed changes nothing the storefront caches. app/revalidate/route.test.ts checks every module tag is
// reachable from here.
const CATALOG = [
  'books',
  'books:featured',
  'books:new-arrivals',
  'books:best-sellers',
  'books:discounted',
  'highlights',
  'categories',
  'authors',
  'authors:options',
  'publishers',
  'sitemap',
] as const;

const TAGS_BY_RESOURCE: Readonly<Record<string, readonly string[]>> = {
  authors: CATALOG,
  books: CATALOG,
  categories: CATALOG,
  publishers: CATALOG,
  // These move stock, which the book pages show.
  orders: CATALOG,
  payments: CATALOG,
  reservations: CATALOG,
  reviews: [...CATALOG, 'reviews'],
  bundles: ['bundles'],
  events: ['events'],
  'manuscript-types': ['packages'],
  'package-sections': ['packages'],
  packages: ['packages'],
  pages: ['pages', 'sitemap'],
  banners: ['banners'],
  stores: ['stores'],
  quotes: ['quotes'],
  highlights: ['highlights'],
  'home-sections': ['home-sections'],
};

const ADMIN_PREFIX = '/api/v1/admin/';

export function getStorefrontTags(resource: string): readonly string[] {
  return Object.hasOwn(TAGS_BY_RESOURCE, resource) ? (TAGS_BY_RESOURCE[resource] ?? []) : [];
}

// "/api/v1/admin/books/5/price" -> "books"; null when the path cannot change the storefront.
export function getStorefrontResource(pathname: string): string | null {
  if (!pathname.startsWith(ADMIN_PREFIX)) return null;

  const resource = pathname.slice(ADMIN_PREFIX.length).split('/')[0] ?? '';

  return getStorefrontTags(resource).length > 0 ? resource : null;
}

export const REVALIDATE_PATH = '/revalidate';
