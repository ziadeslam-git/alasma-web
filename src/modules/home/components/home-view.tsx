import { Fragment, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import { resolveHomeSections, type HomeSectionKey } from '../lib/home-sections';
import type { HomeData } from '../types';
import { HomeBanners } from './home-banners';
import { HomeBooksShelf } from './home-books-shelf';
import { HomeCategoriesSection } from './home-categories-section';
import { HomeQuoteOfDay } from './home-quote-of-day';
import { HomeShowcaseSection } from './home-showcase-section';
import { HomeRecommended } from './home-recommended';
import { HomeStores } from './home-stores-section';
import { HomeEditorialSection, HomeTeamPicks, HomeTrendingBand } from './home-soon-sections';
import { ManifestoHero } from './manifesto-hero';
import styles from './home-view.module.css';

export type HomeViewProps = {
  data: HomeData;
};

// Pure Server Component view of the Home page. Used by both src/app/(site)/page.tsx and src/app/(dev)/dev/home/page.tsx.
// SiteShell owns the only <main>, so HomeView renders a wrapper <div> with section children. The hero stays first; the
// sections after it follow the order and visibility the admin saved (GET /home-sections), and fill themselves.
export function HomeView({ data }: HomeViewProps) {
  const newArrivalsText = messages.home.newArrivals;

  const sections: Record<HomeSectionKey, ReactNode> = {
    banners: <HomeBanners banners={data.banners.items} />,
    showcase: (
      <HomeShowcaseSection event={data.events.items[0]} pick={data.highlights?.bookOfTheMonth} />
    ),
    categories: <HomeCategoriesSection result={data.categories} />,
    new_arrivals: (
      <HomeBooksShelf
        emptyDescription={newArrivalsText.emptyDescription}
        emptyTitle={newArrivalsText.emptyTitle}
        heading={newArrivalsText.heading}
        headingId="home-new-arrivals-heading"
        result={data.newArrivals}
        subtitle={newArrivalsText.subtitle}
        viewAllHref={routes.books}
        viewAllLabel={newArrivalsText.viewAll}
      />
    ),
    editorial: (
      <HomeEditorialSection
        editorsPick={data.highlights?.editorsPick}
        latestNews={data.latestNews}
      />
    ),
    best_sellers: <HomeTrendingBand bestSellers={data.bestSellers.items} />,
    quote_of_day: <HomeQuoteOfDay quote={data.quote.items[0]} />,
    team_picks: <HomeTeamPicks books={data.highlights?.teamPicks ?? []} />,
    stores: <HomeStores stores={data.stores ?? []} />,
  };

  return (
    <div className={styles.page}>
      <ManifestoHero />
      <HomeRecommended />
      {resolveHomeSections(data.sections).map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}
    </div>
  );
}
