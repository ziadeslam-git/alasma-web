import messages from '@/i18n/messages/ar.json';
import { authorRoute } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';
import { FeatureLink } from '@/shared/ui/soon';

import type { BookCardItem } from '../types';
import { BookCard } from './book-card';
import styles from './author-works-section.module.css';

type AuthorWorksSectionProps = {
  authorName: string;
  authorSlug: string;
  books: readonly BookCardItem[];
};

// design/Product.dc.html "other works": a heading with a link and five columns. The cards keep the full cover.
export function AuthorWorksSection({ authorName, authorSlug, books }: AuthorWorksSectionProps) {
  const text = messages.catalog.detail.authorWorks;

  return (
    <section aria-labelledby="author-works-heading" className={styles.section}>
      <div className={styles.header}>
        <h2 id="author-works-heading">{text.heading.replace('{name}', authorName)}</h2>
        <FeatureLink
          className={styles.all}
          feature="catalog-authors"
          href={authorRoute(authorSlug)}
          label={messages.site.soon}
        >
          <span>{text.all}</span>
          <Icon name="arrow" size="sm" />
        </FeatureLink>
      </div>
      <ul className={styles.grid}>
        {books.map((book) => (
          <li key={book.slug}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>
    </section>
  );
}
