import {
  createServerClient,
  nextFetch,
  throwIfError,
  type ServerClientOptions,
} from '@/shared/lib/api';

import { getStores } from '@/modules/stores';

import type { HomeData, HomeSectionResult } from '../types';

export const HOME_REVALIDATE_SECONDS = 300;
// The trending band of the design has five slots.
export const HOME_BEST_SELLERS_COUNT = 5;
// The events feed is read once per direction: enough to find the next event and the latest news.
const HOME_EVENTS_PAGE_SIZE = 48;

export const HOME_CACHE_TAGS = {
  categories: 'categories',
  featured: 'books:featured',
  newArrivals: 'books:new-arrivals',
  events: 'events',
  bestSellers: 'books:best-sellers',
  banners: 'banners',
  quote: 'quotes',
  highlights: 'highlights',
  sections: 'home-sections',
} as const;

export type GetHomeDataOptions = ServerClientOptions;

function toSectionResult<T>(
  settled: PromiseSettledResult<readonly T[]>,
  sectionName: string,
): HomeSectionResult<T> {
  if (settled.status === 'rejected') {
    const status =
      typeof settled.reason === 'object' &&
      settled.reason !== null &&
      'status' in settled.reason &&
      typeof (settled.reason as { status: unknown }).status === 'number'
        ? (settled.reason as { status: number }).status
        : 'network';
    // Short server-side log with no secrets so a failing endpoint is observable without crashing the page.
    console.error(`[home] Failed to fetch ${sectionName} (${String(status)})`);
    return { items: [], status: 'error' };
  }

  const items = settled.value;
  if (items.length === 0) {
    return { items: [], status: 'empty' };
  }

  return { items, status: 'ok' };
}

// Fetches the three live home sections independently with Promise.allSettled. Each fetch uses Next's Data Cache
// (revalidate: 300 + per-resource tag) so a non-200 response is never written into the Data Cache while still allowing
// the page to render with per-section isolation when the API is unreachable at build time or for one endpoint.
export async function getHomeData(options: GetHomeDataOptions = {}): Promise<HomeData> {
  const client = createServerClient(options);

  const [
    featuredSettled,
    newArrivalsSettled,
    categoriesSettled,
    eventsSettled,
    bestSellersSettled,
    bannersSettled,
    quoteSettled,
    highlightsSettled,
    pastEventsSettled,
    sectionsSettled,
    storesSettled,
  ] = await Promise.allSettled([
    client
      .GET('/api/v1/books/featured', {
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.featured] }),
      })
      .then(throwIfError),
    client
      .GET('/api/v1/books/new-arrivals', {
        ...nextFetch({
          revalidate: HOME_REVALIDATE_SECONDS,
          tags: [HOME_CACHE_TAGS.newArrivals],
        }),
      })
      .then(throwIfError),
    client
      .GET('/api/v1/categories', {
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.categories] }),
      })
      .then(throwIfError),
    client
      .GET('/api/v1/events', {
        params: { query: { when: 'upcoming', page: 1, pageSize: HOME_EVENTS_PAGE_SIZE } },
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.events] }),
      })
      .then(throwIfError)
      .then((page) => page.items),
    client
      .GET('/api/v1/books/best-sellers', {
        params: { query: { limit: HOME_BEST_SELLERS_COUNT } },
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.bestSellers] }),
      })
      .then(throwIfError),
    client
      .GET('/api/v1/banners', {
        params: { query: { placement: 'home' } },
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.banners] }),
      })
      .then(throwIfError),
    client
      .GET('/api/v1/quotes/today', {
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.quote] }),
      })
      // 204 means no quote is active today: an empty section, not a failure.
      .then((result) => (result.response.status === 204 ? [] : [throwIfError(result)])),
    client
      .GET('/api/v1/highlights', {
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.highlights] }),
      })
      .then(throwIfError),
    client
      .GET('/api/v1/events', {
        params: { query: { when: 'past', page: 1, pageSize: HOME_EVENTS_PAGE_SIZE } },
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.events] }),
      })
      .then(throwIfError)
      .then((page) => page.items),
    client
      .GET('/api/v1/home-sections', {
        ...nextFetch({ revalidate: HOME_REVALIDATE_SECONDS, tags: [HOME_CACHE_TAGS.sections] }),
      })
      .then(throwIfError),
    getStores(options),
  ]);

  // Events and news share one endpoint: the hero card shows an event, the editorial block the latest news.
  const upcoming = eventsSettled.status === 'fulfilled' ? eventsSettled.value : [];
  const past = pastEventsSettled.status === 'fulfilled' ? pastEventsSettled.value : [];
  const latestNews = [...upcoming, ...past]
    .filter((item) => item.kind === 'News')
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))[0];
  const events = toSectionResult(eventsSettled, 'events');
  const nextEvents = events.items.filter((item) => item.kind !== 'News').slice(0, 1);

  // Without the answer the page keeps its old order, so a failure here is just "nothing configured".
  const sections =
    sectionsSettled.status === 'fulfilled'
      ? [...sectionsSettled.value].sort((a, b) => a.sortOrder - b.sortOrder).map((item) => item.key)
      : undefined;

  // getStores never throws: a failure is an empty list, and the section is simply not drawn.
  const stores =
    storesSettled.status === 'fulfilled'
      ? storesSettled.value.items.map((store) => ({ city: store.city, id: store.id }))
      : [];

  return {
    sections,
    stores,
    featured: toSectionResult(featuredSettled, 'featured'),
    newArrivals: toSectionResult(newArrivalsSettled, 'newArrivals'),
    categories: toSectionResult(categoriesSettled, 'categories'),
    events:
      events.status === 'error'
        ? events
        : { items: nextEvents, status: nextEvents.length > 0 ? 'ok' : 'empty' },
    latestNews,
    bestSellers: toSectionResult(bestSellersSettled, 'bestSellers'),
    banners: toSectionResult(bannersSettled, 'banners'),
    quote: toSectionResult(quoteSettled, 'quote'),
    // Without the picks the page still has its best seller, so a failure here is just "nothing chosen".
    highlights: highlightsSettled.status === 'fulfilled' ? highlightsSettled.value : undefined,
  };
}
