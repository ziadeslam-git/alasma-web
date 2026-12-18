import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import {
  EventsView,
  filterEvents,
  getEvents,
  getEventsPageCount,
  getNewsBanners,
  toEventsTab,
} from '@/modules/events';
import { routes } from '@/shared/config/routes';
import { buildPageMetadata } from '@/shared/seo';

export const metadata: Metadata = buildPageMetadata({
  title: messages.events.title,
  description: messages.events.subtitle,
  path: routes.events,
});

type EventsPageProps = {
  searchParams: Promise<{ page?: string | string[]; type?: string | string[] }>;
};

// Reads ?type and ?page, so it renders per request; the event data itself stays cached.
export default async function EventsPage({ searchParams }: EventsPageProps) {
  const { page: raw, type } = await searchParams;
  const events = await getEvents();

  if (!events) notFound();

  const tab = toEventsTab(type);
  const shown = filterEvents(events, tab);
  const asked = Number(Array.isArray(raw) ? raw[0] : raw);
  const page = Number.isInteger(asked)
    ? Math.min(Math.max(asked, 1), getEventsPageCount(shown))
    : 1;

  // The banners are asked for only on the «أخبار» tab, where they are drawn.
  const banners = tab === 'news' ? await getNewsBanners() : [];

  return <EventsView banners={banners} events={shown} page={page} tab={tab} />;
}
