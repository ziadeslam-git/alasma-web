import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';
import { FeatureLink } from '@/shared/ui/soon';

import styles from './not-found-content.module.css';

// The 404 content only: the caller provides the shell (header, <main>, footer), so a 404 raised inside the site layout
// is never wrapped in a second one.
export function NotFoundContent() {
  const text = messages.site.footer;
  const header = messages.site.header;

  return (
    <div className={styles.wrap}>
      <div className={styles.nf}>
        <div aria-hidden="true" className={styles.number}>
          404
          <Icon className={styles.feather} name="feather" />
        </div>
        <h1>{text.notFoundTitle}</h1>
        <p>{text.notFoundDescription}</p>
        {/* named: the header has a search landmark too */}
        <form
          action={routes.books}
          aria-label={text.notFoundSearchPlaceholder}
          className={styles.form}
          method="get"
          role="search"
        >
          <input
            aria-label={messages.site.search.label}
            name="q"
            placeholder={text.notFoundSearchPlaceholder}
            type="search"
          />
          <button type="submit">{messages.site.search.label}</button>
        </form>
        <div className={styles.links}>
          <Link className={styles.link} href={routes.home}>
            {header.home}
          </Link>
          <Link className={styles.link} href={routes.books}>
            {header.store}
          </Link>
          <FeatureLink
            className={styles.link}
            feature="home-most-popular"
            href={routes.bestsellers}
            label={messages.site.soon}
          >
            {header.bestSellers}
          </FeatureLink>
        </div>
      </div>
    </div>
  );
}
