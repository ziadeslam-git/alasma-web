import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { formatTime, formatWeekdayDate } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import type { EventDetails } from '../api/events-api';
import styles from './events.module.css';
import { ShareButton } from './share-button';

const copy = messages.events;

// design/EventDetail.dc.html. The API links no book to an event, so «اطلب الكتاب» is inert.
export function EventDetailsView({ event }: { event: EventDetails }) {
  const paragraphs = event.description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section className={styles.wrap}>
      <nav aria-label={copy.breadcrumbs} className={styles.crumb}>
        <Link className={styles.crumbLink} href={routes.events}>
          {copy.crumb}
        </Link>
        <Icon name="chev-l" size="sm" />
        <b>{event.title}</b>
      </nav>
      <article className={styles.article}>
        <div className={styles.hero}>
          <BookCover
            as="div"
            className={styles.heroCover}
            imageUrl={event.imageUrl}
            priority
            title={event.title}
            variantKey={event.slug}
          />
        </div>
        <span className={`${styles.tag} ${styles.start}`}>
          {event.kind === 'News' ? copy.kindNews : copy.kind}
        </span>
        <h1>{event.title}</h1>
        <div className={styles.info}>
          <div>
            <small>{copy.date}</small>
            <b>{formatWeekdayDate(event.startsAt)}</b>
          </div>
          <div>
            <small>{copy.time}</small>
            <b>{formatTime(event.startsAt)}</b>
          </div>
          <div>
            <small>{copy.location}</small>
            <b>{event.location ?? copy.noLocation}</b>
          </div>
        </div>
        {paragraphs.map((line, index) => (
          <p key={index}>{line}</p>
        ))}
        <div className={styles.actions}>
          <FeatureGate badge="inline" feature="event-book-link" label={messages.site.soon}>
            <button className={`${styles.button} ${styles.large}`} disabled type="button">
              {copy.orderBook}
            </button>
          </FeatureGate>
          <ShareButton title={event.title} />
        </div>
      </article>
    </section>
  );
}
