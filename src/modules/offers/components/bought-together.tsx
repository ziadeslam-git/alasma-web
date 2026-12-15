import Link from 'next/link';
import { Fragment } from 'react';

import messages from '@/i18n/messages/ar.json';
import { AddToCartButton } from '@/modules/cart';
import { bookRoute } from '@/shared/config/routes';
import { formatMoney } from '@/shared/lib/format';
import { BOOK_COVER_SIZES_THUMB, BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import type { Bundle } from '../api/offers-api';
import styles from './bought-together.module.css';

// "يُشترى معها" of design/Product.dc.html. The prices are the bundle's, from the API.
export function BoughtTogether({ bundle }: { bundle: Bundle }) {
  const text = messages.offers;

  return (
    <section aria-labelledby="bundle-heading" className={styles.section}>
      <div className={styles.card}>
        <h2 id="bundle-heading">{text.boughtTogether}</h2>
        <div className={styles.row}>
          {bundle.books.map((entry, index) => (
            <Fragment key={entry.book.id}>
              {index > 0 ? <Icon name="plus" /> : null}
              <Link
                aria-label={entry.book.title}
                className={styles.book}
                href={bookRoute(entry.book.slug)}
              >
                <BookCover
                  as="div"
                  imageUrl={entry.book.coverImageUrl}
                  sizes={BOOK_COVER_SIZES_THUMB}
                  title={entry.book.title}
                  variantKey={entry.book.slug}
                />
              </Link>
            </Fragment>
          ))}
          <div className={styles.buy}>
            <div>
              <span className={styles.label}>{text.bundlePrice}</span>
              <b className={styles.price}>{formatMoney(bundle.price)}</b>{' '}
              {bundle.saving > 0 ? (
                <s className={styles.oldPrice}>{formatMoney(bundle.booksTotal)}</s>
              ) : null}
            </div>
            {bundle.stockStatus === 'OutOfStock' ? (
              <span className={styles.label}>{text.outOfStock}</span>
            ) : (
              <FeatureGate badge="inline" feature="bundle-add-to-cart" label={messages.site.soon}>
                <AddToCartButton bundleId={bundle.id} className={styles.add} title={bundle.title}>
                  <Icon name="bag" size="sm" />
                  <span>{text.addBundle}</span>
                </AddToCartButton>
              </FeatureGate>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
