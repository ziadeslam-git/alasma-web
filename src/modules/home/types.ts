import type { BookCardItem, CategoryNode } from '@/modules/catalog';
import type { components } from '@/shared/lib/api';

export type HomeEvent = components['schemas']['EventListItemDto'];

export type HomeBanner = components['schemas']['PublicBannerDto'];
export type HomeQuote = components['schemas']['TodayQuoteDto'];

export type HomeSectionStatus = 'ok' | 'empty' | 'error';

export type HomeSectionResult<T> = {
  items: readonly T[];
  status: HomeSectionStatus;
};

export type HomeData = {
  /** The points of sale for the «أين تجد كتبنا» section; an empty or failed list draws nothing. */
  stores?: readonly { city: string; id: number }[];
  /** The visible sections in the admin's order (keys); undefined when the API did not answer. */
  sections?: readonly string[];
  /** The banners of the «home» placement, in the order of the API. */
  banners: HomeSectionResult<HomeBanner>;
  /** The quote of the day (at most one item). */
  quote: HomeSectionResult<HomeQuote>;
  highlights?: HomeHighlights;
  /** The newest entry of kind News, for the editorial block. */
  latestNews?: HomeEvent;
  categories: HomeSectionResult<CategoryNode>;
  /** The nearest upcoming event (at most one item). */
  events: HomeSectionResult<HomeEvent>;
  featured: HomeSectionResult<BookCardItem>;
  /** The best sellers of the last 90 days, best first (the home band shows five). */
  bestSellers: HomeSectionResult<BookCardItem>;
  newArrivals: HomeSectionResult<BookCardItem>;
};

export type HomePick = components['schemas']['HighlightDto'];
export type HomeHighlights = components['schemas']['HighlightsDto'];
