import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { eventRoute, routes } from '@/shared/config/routes';
import { formatDayMonth, formatNumber } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { SafeImage } from '@/shared/ui/safe-image';
import { FeatureGate } from '@/shared/ui/soon';

import type { NewsBanner } from '../api/banners-api';
import type { EventEntry } from '../api/events-api';
import styles from './events.module.css';
import { NewsBannerSlider } from './news-banner-slider';

const copy = messages.events;
const CARDS_PER_PAGE = 6;

// The first page also holds the featured event (the nearest one still to come).
const featuredOf = (events: readonly EventEntry[]) => (events[0]?.isUpcoming ? events[0] : null);

export function getEventsPageCount(events: readonly EventEntry[]): number {
  const cards = events.length - (featuredOf(events) ? 1 : 0);

  return Math.max(1, Math.ceil(cards / CARDS_PER_PAGE));
}

function Featured({ event }: { event: EventEntry }) {
  return (
    <Link className={styles.featured} href={eventRoute(event.slug)}>
      <div className={styles.featuredImage}>
        <BookCover
          as="div"
          className={styles.featuredCover}
          imageUrl={event.imageUrl}
          priority
          title={event.title}
          variantKey={event.slug}
        />
      </div>
      <div className={styles.featuredText}>
        <span className={`${styles.tag} ${styles.tagUpcoming}`}>{copy.upcoming}</span>
        <h2>{event.title}</h2>
        <p>{event.summary}</p>
        <span className={styles.button}>
          {copy.details}
          <Icon name="arrow" size="sm" />
        </span>
      </div>
    </Link>
  );
}

function Card({ event }: { event: EventEntry }) {
  const date = formatDayMonth(event.startsAt);

  return (
    <Link className={styles.card} href={eventRoute(event.slug)}>
      <div className={styles.cardImage}>
        {event.imageUrl ? (
          <SafeImage
            alt=""
            className={styles.cardPhoto}
            height={340}
            sizes="(max-width: 1000px) 100vw, 400px"
            src={event.imageUrl}
            width={600}
          />
        ) : (
          <Icon name="calendar" size="lg" />
        )}
        {date ? (
          <span className={styles.date}>
            {date.day}
            <small>{date.month}</small>
          </span>
        ) : null}
      </div>
      <div className={styles.cardText}>
        <span className={styles.tag}>{event.kind === 'News' ? copy.kindNews : copy.kind}</span>
        <h3>{event.title}</h3>
        <p>{event.summary}</p>
      </div>
    </Link>
  );
}

const TABS = ['all', 'events', 'news'] as const;

export type EventsTab = (typeof TABS)[number];

export const toEventsTab = (value: unknown): EventsTab =>
  TABS.find((tab) => tab === value) ?? 'all';

// The API has one feed for both kinds and no filter for it, so the tab narrows the list here.
export function filterEvents(events: readonly EventEntry[], tab: EventsTab): readonly EventEntry[] {
  if (tab === 'all') return events;

  return events.filter((event) => (event.kind === 'News') === (tab === 'news'));
}

const tabHref = (tab: EventsTab, page = 1) => {
  const query = new URLSearchParams();

  if (tab !== 'all') query.set('type', tab);
  if (page > 1) query.set('page', String(page));

  return query.size > 0 ? `${routes.events}?${query.toString()}` : routes.events;
};

// "الأحداث والأخبار" (design/Events.dc.html). `events` is already narrowed to the tab.
export function EventsView({
  banners = [],
  events,
  page,
  tab = 'all',
}: {
  // The admin's banners; they are drawn under the tabs of the «أخبار» tab only.
  banners?: readonly NewsBanner[];
  events: readonly EventEntry[];
  page: number;
  tab?: EventsTab;
}) {
  const featured = featuredOf(events);
  const rest = featured ? events.slice(1) : events;
  const cards = rest.slice((page - 1) * CARDS_PER_PAGE, page * CARDS_PER_PAGE);
  const pageCount = getEventsPageCount(events);

  return (
    <section className={styles.wrap}>
      <div className={styles.head}>
        <div>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <FeatureGate feature="events-news-filter" label={messages.site.soon}>
          <nav aria-label={copy.tabsLabel} className={styles.tabs}>
            {TABS.map((item) => (
              <Link
                aria-current={item === tab ? 'true' : undefined}
                href={tabHref(item)}
                key={item}
              >
                {copy.tabs[item]}
              </Link>
            ))}
          </nav>
        </FeatureGate>
      </div>
      {tab === 'news' && banners.length > 0 ? (
        <FeatureGate feature="news-banners" label={messages.site.soon} whenSoon="hide">
          <NewsBannerSlider banners={banners} />
        </FeatureGate>
      ) : null}
      {events.length === 0 ? (
        <EmptyState description={copy.emptyDescription} icon="calendar" title={copy.emptyTitle} />
      ) : null}
      {featured && page === 1 ? <Featured event={featured} /> : null}
      {cards.length > 0 ? (
        <div className={styles.grid}>
          {cards.map((event) => (
            <Card event={event} key={event.slug} />
          ))}
        </div>
      ) : null}
      {pageCount > 1 ? (
        <nav aria-label={copy.pagination} className={styles.pages}>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
            <Link
              aria-current={number === page ? 'page' : undefined}
              href={tabHref(tab, number)}
              key={number}
            >
              {formatNumber(number)}
            </Link>
          ))}
        </nav>
      ) : null}
    </section>
  );
}
