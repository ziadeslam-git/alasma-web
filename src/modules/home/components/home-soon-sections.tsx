import type { ReactNode } from 'react';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import type { BookCardItem } from '@/modules/catalog';
import { routes, bookRoute, eventRoute } from '@/shared/config/routes';
import { formatMoney } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import type { HomeEvent, HomePick } from '../types';
import { QUILL_PATH } from './quill-path';
import { TrendControls } from './trend-controls';
import styles from './home-soon-sections.module.css';

// The design highlights the middle slot of the five.
const HIGHLIGHT_INDEX = 2;
const TRENDING_SLOTS = 5;
const TEAM_PICK_SLOTS = [1, 2, 3] as const;
const TREND_ROW_ID = 'home-trending-row';

type Editorial = { title: string; text: string; links: { href: string; label: string }[] };

// The words of the ".spot" block: the owner's pick, else the latest news, else the frame's own text.
function buildEditorial(pick?: HomePick | null, news?: HomeEvent): Editorial {
  const spotlight = messages.home.spotlight;
  const article = news ? [{ href: eventRoute(news.slug), label: spotlight.article }] : [];

  if (pick) {
    return {
      title: pick.title || pick.book.title,
      text: pick.text,
      links: [{ href: bookRoute(pick.book.slug), label: spotlight.cta }, ...article],
    };
  }

  if (news) return { title: news.title, text: news.summary, links: article };

  return {
    title: spotlight.heading,
    text: spotlight.description,
    links: [{ href: routes.books, label: spotlight.store }],
  };
}

// The lower sections of Main.dc.html. Editor's Pick (.spot) is always drawn. Team Picks (.picks) has no API: it
// keeps the frame's markup, inert and labelled soon, with no book data and no live link. The trending band (.band) shows the best sellers.
export function HomeSoonSections({
  beforePicks,
  bestSellers: allBestSellers,
  editorsPick,
  latestNews,
}: {
  /** A live section that sits between the trending band and the team picks. */
  beforePicks?: ReactNode;
  bestSellers: readonly BookCardItem[];
  editorsPick?: HomePick | null;
  latestNews?: HomeEvent;
}) {
  // The band has five slots.
  const bestSellers = allBestSellers.slice(0, TRENDING_SLOTS);
  const soonLabel = messages.site.soon;
  const spotlight = messages.home.spotlight;
  const trending = messages.home.trending;
  const teamPicks = messages.home.teamPicks;
  const editorial = buildEditorial(editorsPick, latestNews);

  return (
    <>
      <FeatureGate feature="home-editor-pick" label={soonLabel} whenSoon="hide">
        <section aria-labelledby="home-spotlight-heading" className={styles.wrapSection}>
          <div className={styles.spot}>
            <div className={styles.spotText}>
              <span className={styles.spotEyebrow}>{spotlight.eyebrow}</span>
              <h2 className={styles.spotHeading} id="home-spotlight-heading">
                {editorial.title}
              </h2>
              <p className={styles.spotDescription}>{editorial.text}</p>
              <div className={styles.spotActions}>
                {editorial.links.map((link) => (
                  <Link className={styles.spotAction} href={link.href} key={link.href}>
                    <span>{link.label}</span>
                    <Icon name="arrow" size="sm" />
                  </Link>
                ))}
              </div>
            </div>
            <div aria-hidden="true" className={styles.spotVisual}>
              {[styles.featherFly, styles.featherLow].map((className) => (
                <svg className={className} key={className} viewBox="33 33 640 640">
                  <path d={QUILL_PATH} fillRule="evenodd" />
                </svg>
              ))}
              <p className={styles.spotQuote}>{spotlight.quote}</p>
            </div>
          </div>
        </section>
      </FeatureGate>

      {bestSellers.length > 0 ? (
        <FeatureGate feature="home-most-popular" label={soonLabel} whenSoon="hide">
          <section aria-labelledby="home-trending-heading" className={styles.band}>
            <div className={styles.bandWrap}>
              <div className={styles.trend}>
                <h2 className={styles.trendHeading} id="home-trending-heading">
                  {trending.heading}
                </h2>
                <TrendControls
                  nextLabel={trending.next}
                  previousLabel={trending.previous}
                  rowId={TREND_ROW_ID}
                />
                <div className={styles.trendRow} id={TREND_ROW_ID}>
                  {bestSellers.map((book, index) => {
                    const isHighlight = index === HIGHLIGHT_INDEX;
                    const authors = book.authors.join(messages.catalog.authorSeparator);
                    return (
                      <Link
                        className={isHighlight ? styles.trendHighlight : styles.trendItem}
                        href={bookRoute(book.slug)}
                        key={book.id}
                      >
                        <div className={styles.trendItemHeader}>
                          <h3 className={styles.trendItemTitle}>{book.title}</h3>
                          {authors ? (
                            <span
                              className={
                                isHighlight
                                  ? styles.trendHighlightSubtitle
                                  : styles.trendItemSubtitle
                              }
                            >
                              {authors}
                            </span>
                          ) : null}
                        </div>
                        <div className={isHighlight ? styles.trendHighlightBox : styles.trendBox}>
                          <BookCover
                            as="div"
                            className={styles.trendCover}
                            imageUrl={book.coverImageUrl}
                            title={book.title}
                            variantKey={book.slug}
                          />
                        </div>
                        {isHighlight ? (
                          <span className={styles.trendPrice}>
                            <b>{formatMoney(book.finalPrice)}</b>
                            <span aria-hidden="true">
                              <Icon name="arrow" size="sm" />
                            </span>
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
                <div className={styles.trendFooter}>
                  <Link className={styles.trendCta} href={routes.bestsellers}>
                    <span className={styles.trendCtaText}>{trending.viewAll}</span>
                    <span className={styles.trendCtaIcon}>
                      <Icon name="arrow" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </FeatureGate>
      ) : null}

      {beforePicks}

      <section
        aria-labelledby="home-team-picks-heading"
        className={`${styles.wrapSection} ${styles.picksSection}`}
      >
        <FeatureGate feature="home-team-picks" label={soonLabel}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionHeading} id="home-team-picks-heading">
                {teamPicks.heading}
              </h2>
              <p className={styles.sectionSubtitle}>{teamPicks.subtitle}</p>
            </div>
          </div>
          <div className={styles.picksGrid}>
            {TEAM_PICK_SLOTS.map((slot) => (
              <div className={styles.pickCard} key={slot}>
                <BookCover
                  as="div"
                  className={styles.pickCover}
                  title={teamPicks.heading}
                  variantKey={`pick-${String(slot)}`}
                />
                <div className={styles.pickBody}>
                  <h3 className={styles.pickTitle}>{teamPicks.placeholderTitle}</h3>
                  <div className={styles.pickQuote}>
                    <span aria-hidden="true" className={styles.pickAvatar}>
                      <Icon name="feather" size="sm" />
                    </span>
                    <span>{teamPicks.placeholderQuote}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </FeatureGate>
      </section>
    </>
  );
}
