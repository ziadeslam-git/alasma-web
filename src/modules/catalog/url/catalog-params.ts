// The URL is the single source of truth of the catalog filters. This file is the pure contract between a URL and a
// typed CatalogParams value: it never throws and only ever returns values the backend (GET /books) accepts.

export const CATALOG_SORTS = [
  'newest',
  'oldest',
  'bestseller',
  'price_asc',
  'price_desc',
  'title',
] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

// The values GET /books?language= takes (one at a time).
export const CATALOG_LANGUAGES = ['Arabic', 'English'] as const;
export type CatalogLanguage = (typeof CATALOG_LANGUAGES)[number];

export const DEFAULT_CATALOG_SORT: CatalogSort = 'newest';
export const DEFAULT_CATALOG_PAGE = 1;

// Same limits as the backend validator (BookSearchFilterValidator.MaxQueryLength = 200) and the Category/Author/Publisher
// Slug column max length (200 in CategoryConfiguration, AuthorConfiguration, PublisherConfiguration).
export const MAX_QUERY_LENGTH = 200;
export const MAX_SLUG_LENGTH = 200;
// Maximum book slug length allowed by the backend validator (CatalogQueryLimits.MaxSlugLength = 350).
export const MAX_BOOK_SLUG_LENGTH = 350;
// Capped at 999,999.99 inside the backend's decimal(18,2) Book.Price column (AppDbContext.ConfigureConventions) and
// safely inside IEEE-754 double precision so a hand-edited URL can never overflow SQL decimal or round at 0.01 precision.
export const MAX_PRICE = 999_999.99;
export const MAX_PAGE = 10_000;

export type CatalogParams = {
  q?: string;
  // Slug (or numeric id) of a category, an author and a publisher: the API takes ONE value for each.
  category?: string;
  author?: string;
  publisher?: string;
  language?: CatalogLanguage;
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  hasDiscount: boolean;
  sort: CatalogSort;
  page: number;
};

// Next's searchParams shape.
export type RawSearchParams = Record<string, string | string[] | undefined>;

export const emptyCatalogParams: CatalogParams = {
  inStock: false,
  hasDiscount: false,
  sort: DEFAULT_CATALOG_SORT,
  page: DEFAULT_CATALOG_PAGE,
};

// Letters, digits, marks, "-" and "_" in any script (Arabic slugs), so ":", "<", quotes and spaces never get in.
const slugPattern = /^[\p{L}\p{N}\p{M}_-]+$/u;
const priceTextPattern = /^\d+(\.\d{1,2})?$/;
const pageTextPattern = /^[1-9]\d*$/;
// Rejects control characters in free text.
const controlCharacters = /[\u0000-\u001F\u007F]/;

export function sanitizeSlug(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const slug = value.trim();
  if (slug.length === 0 || slug.length > MAX_SLUG_LENGTH || !slugPattern.test(slug)) {
    return undefined;
  }

  return slug;
}

export function sanitizeQuery(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const query = value.trim().replace(/\s+/g, ' ');
  if (query.length === 0 || query.length > MAX_QUERY_LENGTH || controlCharacters.test(query)) {
    return undefined;
  }

  return query;
}

// Accepts a non-negative decimal number with at most two decimals, as text or as a number. No exponent, no sign.
export function sanitizePrice(value: unknown): number | undefined {
  const text = typeof value === 'number' && Number.isFinite(value) ? String(value) : value;
  if (typeof text !== 'string' || !priceTextPattern.test(text.trim())) {
    return undefined;
  }

  const price = Number(text.trim());
  return Number.isFinite(price) && price <= MAX_PRICE ? price : undefined;
}

export function sanitizeSort(value: unknown): CatalogSort {
  return CATALOG_SORTS.find((sort) => sort === value) ?? DEFAULT_CATALOG_SORT;
}

export function sanitizeLanguage(value: unknown): CatalogLanguage | undefined {
  return CATALOG_LANGUAGES.find((language) => language === value);
}

export function sanitizePage(value: unknown): number {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string' || !pageTextPattern.test(text)) {
    return DEFAULT_CATALOG_PAGE;
  }

  const page = Number(text);
  return Number.isSafeInteger(page) && page <= MAX_PAGE ? page : DEFAULT_CATALOG_PAGE;
}

// Documented forms: "true" turns the switch on. "false" (and anything else) is the default, off.
export function sanitizeFlag(value: unknown): boolean {
  return value === true || value === 'true';
}

// When min > max, max is dropped so the URL always describes a range the API accepts without rejecting (400).
export function orderPriceRange(
  minPrice: number | undefined,
  maxPrice: number | undefined,
): Pick<CatalogParams, 'minPrice' | 'maxPrice'> {
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    return { minPrice };
  }

  return {
    ...(minPrice === undefined ? {} : { minPrice }),
    ...(maxPrice === undefined ? {} : { maxPrice }),
  };
}

// Turns any partial value into a valid CatalogParams. Used by the parser and by the href helpers.
export function normalizeCatalogParams(
  input: Partial<Record<keyof CatalogParams, unknown>>,
): CatalogParams {
  const q = sanitizeQuery(input.q);
  const category = sanitizeSlug(input.category);
  const author = sanitizeSlug(input.author);
  const publisher = sanitizeSlug(input.publisher);
  const language = sanitizeLanguage(input.language);
  const range = orderPriceRange(sanitizePrice(input.minPrice), sanitizePrice(input.maxPrice));

  return {
    ...(q === undefined ? {} : { q }),
    ...(category === undefined ? {} : { category }),
    ...(author === undefined ? {} : { author }),
    ...(publisher === undefined ? {} : { publisher }),
    ...(language === undefined ? {} : { language }),
    ...range,
    inStock: sanitizeFlag(input.inStock),
    hasDiscount: sanitizeFlag(input.hasDiscount),
    sort: sanitizeSort(input.sort),
    page: sanitizePage(input.page),
  };
}

// Repeated keys use the FIRST value (an invalid first value is dropped, the next one is not tried).
function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const urlKeys = [
  'q',
  'category',
  'author',
  'publisher',
  'language',
  'minPrice',
  'maxPrice',
  'inStock',
  'hasDiscount',
  'sort',
  'page',
] as const satisfies readonly (keyof CatalogParams)[];

// Never throws: anything that is not a plain object gives the defaults. Unknown keys are ignored.
export function parseCatalogParams(searchParams: unknown): CatalogParams {
  if (typeof searchParams !== 'object' || searchParams === null) {
    return { ...emptyCatalogParams };
  }

  const source = searchParams as RawSearchParams;
  const picked: Partial<Record<keyof CatalogParams, unknown>> = {};
  for (const key of urlKeys) {
    if (Object.hasOwn(source, key)) {
      picked[key] = firstValue(source[key]);
    }
  }

  return normalizeCatalogParams(picked);
}
