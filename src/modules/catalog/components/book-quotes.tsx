import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';

import { getBookQuotes } from '../api/get-book-quotes';
import styles from './book-quotes.module.css';

// The quotes the owner saved for this book. Nothing is drawn when there are none.
export async function BookQuotes({ slug }: { slug: string }) {
  const quotes = await getBookQuotes(slug);

  if (quotes.length === 0) return null;

  const text = messages.catalog.quotes;

  return (
    <section aria-labelledby="book-quotes-heading" className={styles.section}>
      <h2 id="book-quotes-heading">{text.heading}</h2>
      <ul className={styles.list}>
        {quotes.map((quote, index) => (
          <li key={index}>
            <figure>
              <blockquote>{quote.text}</blockquote>
              {quote.speaker || quote.pageNumber ? (
                <figcaption>
                  {quote.speaker ? <span>{quote.speaker}</span> : null}
                  {quote.pageNumber ? (
                    <span>{text.page.replace('{page}', formatNumber(quote.pageNumber))}</span>
                  ) : null}
                </figcaption>
              ) : null}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
