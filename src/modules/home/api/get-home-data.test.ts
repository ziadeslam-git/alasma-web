import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BookCardItem, CategoryNode } from '@/modules/catalog';
import { server } from '@/mocks/server';

import { getHomeData, HOME_CACHE_TAGS, HOME_REVALIDATE_SECONDS } from './get-home-data';

const ORIGIN = 'http://localhost:5198';

const sampleBook: BookCardItem = {
  id: 1,
  slug: 'cairo-nights',
  title: 'ليالي القاهرة',
  coverImageUrl: null,
  authors: ['عمر الشريف'],
  price: 130,
  finalPrice: 130,
  discountPercent: 0,
  stockStatus: 'InStock',
  isNew: true,
  isOwn: false,
  isFeatured: true,
};

const sampleEvent = {
  title: 'Event',
  slug: 'event-1',
  imageUrl: null,
  location: 'Cairo',
  startsAt: '2026-12-05T16:00:00Z',
  endsAt: null,
  summary: 'Summary',
};

const eventsPage = (items: (typeof sampleEvent)[]) => ({
  items,
  page: 1,
  pageSize: 1,
  totalCount: items.length,
});

const sampleCategory: CategoryNode = {
  id: 10,
  slug: 'novels',
  name: 'الروايات',
  imageUrl: null,
  bookCount: 0,
  children: [],
};

describe('getHomeData', () => {
  beforeEach(() => {
    server.use(
      http.get(`${ORIGIN}/api/v1/highlights`, () =>
        HttpResponse.json({ bookOfTheMonth: null, editorsPick: null }),
      ),
    );
  });

  beforeEach(() => {
    server.use(
      http.get(`${ORIGIN}/api/v1/banners`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/home-sections`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/stores`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/quotes/today`, () => new HttpResponse(null, { status: 204 })),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes the 300s revalidate constant and cache tags', () => {
    expect(HOME_REVALIDATE_SECONDS).toBe(300);
    expect(HOME_CACHE_TAGS).toEqual({
      categories: 'categories',
      featured: 'books:featured',
      newArrivals: 'books:new-arrivals',
      events: 'events',
      bestSellers: 'books:best-sellers',
      banners: 'banners',
      quote: 'quotes',
      highlights: 'highlights',
      sections: 'home-sections',
    });
  });

  it('returns status ok for all three sections when all three endpoints succeed with items', async () => {
    server.use(
      http.get(`${ORIGIN}/api/v1/books/featured`, () => HttpResponse.json([sampleBook])),
      http.get(`${ORIGIN}/api/v1/books/new-arrivals`, () => HttpResponse.json([sampleBook])),
      http.get(`${ORIGIN}/api/v1/categories`, () => HttpResponse.json([sampleCategory])),
      http.get(`${ORIGIN}/api/v1/events`, () => HttpResponse.json(eventsPage([sampleEvent]))),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([sampleBook])),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([sampleBook])),
    );

    const data = await getHomeData({ origin: ORIGIN });

    expect(data).toEqual({
      sections: [],
      stores: [],
      highlights: { bookOfTheMonth: null, editorsPick: null },
      events: { items: [sampleEvent], status: 'ok' },
      bestSellers: { items: [sampleBook], status: 'ok' },
      banners: { items: [], status: 'empty' },
      quote: { items: [], status: 'empty' },
      featured: { items: [sampleBook], status: 'ok' },
      newArrivals: { items: [sampleBook], status: 'ok' },
      categories: { items: [sampleCategory], status: 'ok' },
    });
  });

  it('returns status empty when an endpoint returns an empty array', async () => {
    server.use(
      http.get(`${ORIGIN}/api/v1/books/featured`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/books/new-arrivals`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/categories`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/events`, () => HttpResponse.json(eventsPage([]))),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([])),
    );

    const data = await getHomeData({ origin: ORIGIN });

    expect(data).toEqual({
      sections: [],
      stores: [],
      highlights: { bookOfTheMonth: null, editorsPick: null },
      events: { items: [], status: 'empty' },
      bestSellers: { items: [], status: 'empty' },
      banners: { items: [], status: 'empty' },
      quote: { items: [], status: 'empty' },
      featured: { items: [], status: 'empty' },
      newArrivals: { items: [], status: 'empty' },
      categories: { items: [], status: 'empty' },
    });
  });

  it('isolates a single failing section and keeps the other two sections ok', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(
      http.get(`${ORIGIN}/api/v1/books/featured`, () =>
        HttpResponse.json({ title: 'Server Error' }, { status: 500 }),
      ),
      http.get(`${ORIGIN}/api/v1/books/new-arrivals`, () => HttpResponse.json([sampleBook])),
      http.get(`${ORIGIN}/api/v1/categories`, () => HttpResponse.json([sampleCategory])),
      http.get(`${ORIGIN}/api/v1/events`, () => HttpResponse.json(eventsPage([sampleEvent]))),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([sampleBook])),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([sampleBook])),
    );

    const data = await getHomeData({ origin: ORIGIN });

    expect(data.events.status).toBe('ok');
    expect(data.featured).toEqual({ items: [], status: 'error' });
    expect(data.newArrivals).toEqual({ items: [sampleBook], status: 'ok' });
    expect(data.categories).toEqual({ items: [sampleCategory], status: 'ok' });
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledWith('[home] Failed to fetch featured (500)');
  });

  it('returns status error for all three sections when all endpoints fail without throwing', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(
      http.get(`${ORIGIN}/api/v1/books/featured`, () => HttpResponse.error()),
      http.get(`${ORIGIN}/api/v1/books/new-arrivals`, () =>
        HttpResponse.json({ title: 'Service Unavailable' }, { status: 503 }),
      ),
      http.get(`${ORIGIN}/api/v1/categories`, () =>
        HttpResponse.json({ title: 'Bad Gateway' }, { status: 502 }),
      ),
      http.get(`${ORIGIN}/api/v1/events`, () =>
        HttpResponse.json({ title: 'Down' }, { status: 500 }),
      ),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.error()),
    );

    const data = await getHomeData({ origin: ORIGIN });

    expect(data).toEqual({
      sections: [],
      stores: [],
      highlights: { bookOfTheMonth: null, editorsPick: null },
      featured: { items: [], status: 'error' },
      newArrivals: { items: [], status: 'error' },
      categories: { items: [], status: 'error' },
      events: { items: [], status: 'error' },
      bestSellers: { items: [], status: 'error' },
      banners: { items: [], status: 'empty' },
      quote: { items: [], status: 'empty' },
    });
    expect(errorSpy).toHaveBeenCalledTimes(5);
  });

  it('returns the banners and the quote of the day', async () => {
    const banner = { alt: 'A', imageUrl: 'https://x.test/a.jpg', linkUrl: '/books' };
    const quote = { link: null, speaker: 'S', text: 'T' };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(
      http.get(`${ORIGIN}/api/v1/books/featured`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/books/new-arrivals`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/categories`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/events`, () => HttpResponse.json(eventsPage([]))),
      http.get(`${ORIGIN}/api/v1/books/best-sellers`, () => HttpResponse.json([])),
      http.get(`${ORIGIN}/api/v1/banners`, () => HttpResponse.json([banner])),
      http.get(`${ORIGIN}/api/v1/quotes/today`, () => HttpResponse.json(quote)),
    );

    const data = await getHomeData({ origin: ORIGIN });

    expect(data.banners).toEqual({ items: [banner], status: 'ok' });
    expect(data.quote).toEqual({ items: [quote], status: 'ok' });
  });

  it('returns the visible section keys in the order of the API, and nothing when it fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(
      http.get(`${ORIGIN}/api/v1/home-sections`, () =>
        HttpResponse.json([
          { key: 'best_sellers', sortOrder: 2 },
          { key: 'banners', sortOrder: 1 },
        ]),
      ),
    );

    expect((await getHomeData({ origin: ORIGIN })).sections).toEqual(['banners', 'best_sellers']);

    server.use(http.get(`${ORIGIN}/api/v1/home-sections`, () => HttpResponse.error()));

    expect((await getHomeData({ origin: ORIGIN })).sections).toBeUndefined();
  });
});
