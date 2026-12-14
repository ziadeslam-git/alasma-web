import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import type { BookCardItem } from '@/modules/catalog';
import { WishlistHeart } from '@/modules/wishlist';
import { bookRoute, eventRoute, routes } from '@/shared/config/routes';
import { BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import type { HomeEvent, HomePick } from '../types';
import { QUILL_PATH } from './quill-path';

import styles from './home-showcase-section.module.css';

// Matches the ".hero" grid on Main.dc.html: Book of the Month (the owner's pick, else the best seller), Author Event card
// (home-event-card, live: the nearest upcoming event), and New Releases store CTA card (live link to /books?sort=newest).
export function HomeShowcaseSection({
  bestSeller,
  event,
  newest,
  pick,
}: {
  bestSeller?: BookCardItem;
  event?: HomeEvent;
  /** The newest book, for a store that has no sale yet. */
  newest?: BookCardItem;
  /** The owner's own choice; without one the best seller is shown. */
  pick?: HomePick | null;
}) {
  const book = pick?.book ?? bestSeller ?? newest;
  const text = messages.home.showcase;
  const soonLabel = messages.site.soon;

  return (
    <section aria-label={text.ariaLabel} className={styles.section}>
      <div className={styles.grid}>
        <div className={styles.mainSlot}>
          {book ? (
            <FeatureGate feature="home-book-of-month" label={soonLabel} whenSoon="hide">
              <div className={styles.mainCard}>
                <div className={styles.mainText}>
                  <div className={styles.badgeRow}>
                    <span className={styles.badge}>{text.bookOfMonthBadge}</span>
                  </div>
                  <h2 className={styles.mainTitle}>{pick?.title || book.title}</h2>
                  <p className={styles.mainDescription}>
                    {pick ? pick.text : text.bookOfMonthPick}
                  </p>
                  <div className={styles.mainActions}>
                    <Link className={styles.primaryAction} href={bookRoute(book.slug)}>
                      <span>{text.orderNow}</span>
                      <Icon name="arrow" size="sm" />
                    </Link>
                    <FeatureGate feature="wishlist-heart" label={soonLabel} whenSoon="hide">
                      <WishlistHeart
                        bookId={book.id}
                        className={styles.outlineAction}
                        title={book.title}
                      />
                    </FeatureGate>
                  </div>
                </div>
                <div aria-hidden="true" className={styles.mainVisual}>
                  <BookCover
                    as="div"
                    className={styles.cover}
                    imageUrl={book.coverImageUrl}
                    title={book.title}
                    variantKey={book.slug}
                  />
                </div>
              </div>
            </FeatureGate>
          ) : (
            <div className={styles.mainCard}>
              <div className={styles.mainText}>
                <div className={styles.badgeRow}>
                  <span className={styles.badge}>{text.bookOfMonthBadge}</span>
                </div>
                <h2 className={styles.mainTitle}>{text.bookOfMonthTitle}</h2>
                <p className={styles.mainDescription}>{text.bookOfMonthDescription}</p>
                <div className={styles.mainActions}>
                  <Link className={styles.primaryAction} href={routes.books}>
                    <span>{text.browseStore}</span>
                    <Icon name="arrow" size="sm" />
                  </Link>
                </div>
              </div>
              <div aria-hidden="true" className={styles.mainVisual}>
                <BookCover
                  as="div"
                  className={styles.cover}
                  title={text.bookOfMonthTitle}
                  variantKey="book-of-month"
                />
              </div>
            </div>
          )}
        </div>

        <div className={styles.side}>
          {event ? (
            <FeatureGate feature="home-event-card" label={soonLabel} whenSoon="hide">
              <div className={styles.eventCard}>
                <svg aria-hidden="true" className={styles.eventFeather} viewBox="33 33 640 640">
                  <path d={QUILL_PATH} fillRule="evenodd" />
                </svg>
                <h2 className={styles.sideTitle}>
                  <Link className={styles.eventLink} href={eventRoute(event.slug)}>
                    {event.title}
                  </Link>
                </h2>
                <p className={styles.eventDescription}>{event.summary}</p>
                <FeatureGate badge="inline" feature="event-register" label={soonLabel}>
                  <span className={styles.eventAction}>{text.eventAction}</span>
                </FeatureGate>
              </div>
            </FeatureGate>
          ) : (
            <div className={styles.eventCard}>
              <svg aria-hidden="true" className={styles.eventFeather} viewBox="33 33 640 640">
                <path d={QUILL_PATH} fillRule="evenodd" />
              </svg>
              <h2 className={styles.sideTitle}>{text.eventTitle}</h2>
              <p className={styles.eventDescription}>{text.eventDescription}</p>
              <Link className={styles.eventAction} href={routes.events}>
                {text.allEvents}
              </Link>
            </div>
          )}

          <Link className={styles.releasesCard} href={routes.books}>
            <div className={styles.releasesCopy}>
              <h2 className={styles.sideTitle}>{text.newReleasesTitle}</h2>
              <span className={styles.releasesSubtitle}>{text.newReleasesSubtitle}</span>
            </div>
            <span aria-hidden="true" className={styles.releasesIcon}>
              <Icon name="arrow" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
