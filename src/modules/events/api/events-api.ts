import {
  createServerClient,
  nextFetch,
  throwIfError,
  type components,
  type ServerClientOptions,
} from '@/shared/lib/api';
import { isValidSegment, segmentRules } from '@/shared/lib/routing/segment-guard';

export type EventListItem = components['schemas']['EventListItemDto'];
export type EventDetails = components['schemas']['EventDetailsDto'];
export type EventEntry = EventListItem & { isUpcoming: boolean };

export const EVENT_SLUG_MAX_LENGTH = segmentRules.events?.maxLength ?? 0;
const EVENTS_REVALIDATE_SECONDS = 300;
// The same tag as the home hero card, so one admin save refreshes both.
const EVENTS_CACHE_TAG = 'events';
const API_PAGE_SIZE = 48;
// A publishing house has tens of events, not hundreds: this bounds the work if that ever changes.
const MAX_API_PAGES = 5;

const cached = () => nextFetch({ revalidate: EVENTS_REVALIDATE_SECONDS, tags: [EVENTS_CACHE_TAG] });

async function readAll(
  when: 'upcoming' | 'past',
  options: ServerClientOptions,
): Promise<EventListItem[] | null> {
  const client = createServerClient(options);
  const items: EventListItem[] = [];

  for (let page = 1; page <= MAX_API_PAGES; page += 1) {
    const result = await client.GET('/api/v1/events', {
      params: { query: { page, pageSize: API_PAGE_SIZE, when } },
      ...cached(),
    });

    // The whole feature answers 404 while its flag is off.
    if (result.response.status === 404) return null;
    if (!result.data) throwIfError(result);

    items.push(...(result.data?.items ?? []));
    if (page >= (result.data?.totalPages ?? 1)) break;
  }

  return items;
}

// One list as the page shows it: what is coming (nearest first), then what passed (newest first). null = switched off.
export async function getEvents(options: ServerClientOptions = {}): Promise<EventEntry[] | null> {
  const [upcoming, past] = await Promise.all([
    readAll('upcoming', options),
    readAll('past', options),
  ]);

  if (!upcoming || !past) return null;

  return [
    ...upcoming.map((event) => ({ ...event, isUpcoming: true })),
    ...past.map((event) => ({ ...event, isUpcoming: false })),
  ];
}

export function normalizeEventSlug(raw: string | undefined): string | null {
  const rule = segmentRules.events;

  if (!raw || !rule || !isValidSegment(raw, rule)) return null;

  return decodeURIComponent(raw);
}

export async function getEvent(
  slug: string,
  options: ServerClientOptions = {},
): Promise<EventDetails | null> {
  const result = await createServerClient(options).GET('/api/v1/events/{slug}', {
    params: { path: { slug } },
    ...cached(),
  });

  if (result.response.status === 404 || result.response.status === 400) return null;
  if (!result.data) throwIfError(result);

  return result.data ?? null;
}
