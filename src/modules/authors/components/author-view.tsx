import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs';
import { ButtonLink } from '@/shared/ui/button';

import type { Author } from '../api/authors';
import { AuthorAvatar } from './author-avatar';
import { AuthorLinks } from './author-links';
import styles from './authors.module.css';

// design/Author.dc.html: the breadcrumb (authors > name), the author's card (.ph2: avatar, name, bio, stat) and the
// books heading with the grid. The stat is a slot: its total comes from the books list, which streams.
type Props = { author: Author; stat?: ReactNode; children: ReactNode };

export function AuthorView({ author, stat, children }: Props) {
  return (
    <div className={styles.container}>
      <Breadcrumbs
        label={messages.catalog.detail.breadcrumbsLabel}
        items={[
          { label: messages.site.header.authors, href: routes.authors },
          { label: author.name },
        ]}
      />
      <div className={styles.profile}>
        <AuthorAvatar
          name={author.name}
          photoUrl={author.photoUrl}
          priority
          size={160}
          variant="hero"
        />
        <div>
          <h1>{author.name}</h1>
          {author.fullBio || author.shortBio ? (
            <p className={styles.bio}>{author.fullBio || author.shortBio}</p>
          ) : null}
          <AuthorLinks links={author.socialLinks} />
        </div>
        {stat}
      </div>
      <section className={styles.booksSection}>
        <h2>{messages.authors.booksHeadingNamed.replace('{name}', author.name)}</h2>
        {children}
        <ButtonLink
          className={styles.viewAll}
          href={`${routes.books}?author=${encodeURIComponent(author.slug)}`}
          size="sm"
          variant="outline"
        >
          {messages.authors.viewAll}
        </ButtonLink>
      </section>
    </div>
  );
}
