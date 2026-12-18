import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { HOME_QUOTE_ANCHOR, authorRoute, bookRoute } from '@/shared/config/routes';
import { FeatureGate } from '@/shared/ui/soon';

import type { HomeQuote } from '../types';
import styles from './home-quote-of-day.module.css';

// The quote of the Cairo day. The header link jumps to this section, so it is always drawn: with no quote (none set for
// today, or the API failed) it says so, instead of leaving the link to reload the home page with nothing to land on.
export function HomeQuoteOfDay({ quote }: { quote: HomeQuote | undefined }) {
  const text = messages.home.quoteOfDay;
  const link = quote?.link;

  return (
    <FeatureGate feature="home-quotes" label={messages.site.soon} whenSoon="hide">
      <section aria-labelledby={HOME_QUOTE_ANCHOR} className={styles.section}>
        <h2 id={HOME_QUOTE_ANCHOR}>{text.heading}</h2>
        {quote ? (
          <figure className={styles.figure}>
            <blockquote>{quote.text}</blockquote>
            {quote.speaker ? <figcaption>{quote.speaker}</figcaption> : null}
          </figure>
        ) : (
          <p className={styles.empty}>{text.empty}</p>
        )}
        {link ? (
          <Link
            className={styles.link}
            href={link.type === 'Book' ? bookRoute(link.slug) : authorRoute(link.slug)}
          >
            {link.type === 'Book' ? text.bookLink : text.authorLink}
          </Link>
        ) : null}
      </section>
    </FeatureGate>
  );
}
