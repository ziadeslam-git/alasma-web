import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { EventDetailsView, getEvent, normalizeEventSlug } from '@/modules/events';
import { eventRoute } from '@/shared/config/routes';
import { buildPageMetadata } from '@/shared/seo';

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

type EventPageProps = { params: Promise<{ slug: string }> };

async function resolveEvent(params: EventPageProps['params']) {
  const slug = normalizeEventSlug((await params).slug);

  if (!slug) notFound();

  const event = await getEvent(slug);

  if (!event) notFound();

  return event;
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const event = await resolveEvent(params);

  return buildPageMetadata({
    title: event.title,
    description: event.summary,
    path: eventRoute(event.slug),
  });
}

export default async function EventPage({ params }: EventPageProps) {
  return <EventDetailsView event={await resolveEvent(params)} />;
}
