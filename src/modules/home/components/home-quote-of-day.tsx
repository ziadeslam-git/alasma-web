import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { authorRoute, bookRoute } from '@/shared/config/routes';
import { FeatureGate } from '@/shared/ui/soon';

import type { HomeQuote } from '../types';
import styles from './home-quote-of-day.module.css';

// The quote of the Cairo day. Nothing is rendered when there is none or the API failed.
export function HomeQuoteOfDay({ quote }: { quote: HomeQuote | undefined }) {
  if (!quote) return null;

  const text = messages.home.quoteOfDay;
  const { link } = quote;

  return (
    <FeatureGate feature="home-quotes" label={messages.site.soon} whenSoon="hide">
      <section aria-labelledby="home-quote-heading" className={styles.section}>
        <h2 id="home-quote-heading">{text.heading}</h2>
        <figure className={styles.figure}>
          <blockquote>{quote.text}</blockquote>
          {quote.speaker ? <figcaption>{quote.speaker}</figcaption> : null}
        </figure>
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
