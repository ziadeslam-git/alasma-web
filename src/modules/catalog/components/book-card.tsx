import Link from 'next/link';
import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { AddToCartButton } from '@/modules/cart';
import { WishlistHeart } from '@/modules/wishlist';
import { bookRoute } from '@/shared/config/routes';
import { formatDate, formatDiscountBadge, formatMoney, formatNumber } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import type { BookCardItem } from '../types';
import styles from './book-card.module.css';
import { HouseMedal } from './house-medal';

export type BookCardProps = {
  book: BookCardItem;
  priority?: boolean;
  /** The wishlist page puts its remove button here (corner of the cover); the heart in the action bar is left out. */
  removeSlot?: ReactNode;
  /** Position in a ranked list (best sellers): shown as a round badge in the cover corner. */
  rank?: number;
  /** The frame's ".sc" tile (white box, cover 58% wide), used by the search results. */
  isTile?: boolean;
};

export function BookCard({
  book,
  priority = false,
  removeSlot,
  rank,
  isTile = false,
}: BookCardProps) {
  const text = messages.catalog;
  const soonLabel = messages.site.soon;
  const href = bookRoute(book.slug);
  const isOutOfStock = book.stockStatus === 'OutOfStock';
  const isLowStock = book.stockStatus === 'LowStock';
  const hasDiscount = book.discountPercent > 0 && book.finalPrice < book.price;
  const authorsText =
    book.authors.length > 0
      ? `${text.authorPrefix}${book.authors.join(text.authorSeparator)}`
      : null;

  const cardClassName = [
    styles.card,
    isOutOfStock ? styles.outOfStock : '',
    removeSlot ? styles.hasRemove : '',
    isTile || removeSlot ? styles.tile : '',
  ]
    .filter(Boolean)
    .join(' ');
  const priceClassName = [styles.price, hasDiscount ? styles.priceSale : '']
    .filter(Boolean)
    .join(' ');

  return (
    <article className={cardClassName}>
      {removeSlot}
      <div className={styles.figure}>
        {hasDiscount ? (
          <span className={`${styles.tag} ${styles.tagDiscount}`}>
            {formatDiscountBadge(book.discountPercent)}
          </span>
        ) : null}
        <div className={styles.badges}>
          {isOutOfStock ? (
            <span className={`${styles.tag} ${styles.tagLow}`}>{text.stock.outOfStock}</span>
          ) : isLowStock ? (
            <span className={`${styles.tag} ${styles.tagLow}`}>{text.stock.lowStock}</span>
          ) : null}
          {book.isFeatured ? (
            <span className={`${styles.tag} ${styles.tagFeatured}`}>{text.featuredBadge}</span>
          ) : null}
          {book.isNew && !hasDiscount ? (
            <span className={`${styles.tag} ${styles.tagNew}`}>{text.newBadge}</span>
          ) : null}
        </div>
        {book.isOwn ? <HouseMedal isCompact /> : null}
        {rank !== undefined ? (
          <span
            aria-label={text.rankLabel.replace('{rank}', formatNumber(rank))}
            className={styles.rank}
            role="img"
          >
            {formatNumber(rank)}
          </span>
        ) : null}
        <Link aria-hidden="true" className={styles.top} href={href} tabIndex={-1}>
          <BookCover
            as="div"
            className={styles.cover}
            imageUrl={book.coverImageUrl}
            priority={priority}
            title={book.title}
            variantKey={book.slug}
          />
        </Link>

        <div className={styles.actions}>
          <FeatureGate feature="quick-view" label={soonLabel}>
            <span />
          </FeatureGate>
          {isOutOfStock ? (
            <FeatureGate feature="reservations-notify-me" label={soonLabel} whenSoon="hide">
              <button
                className={`${styles.actionButton} ${styles.notifyButton}`}
                disabled
                type="button"
              >
                <Icon name="bell" size="sm" />
                <span>{text.notifyMe}</span>
              </button>
            </FeatureGate>
          ) : (
            <AddToCartButton bookId={book.id} className={styles.actionButton} title={book.title} />
          )}
          {removeSlot ? null : (
            <FeatureGate feature="wishlist-heart" label={soonLabel} whenSoon="hide">
              <WishlistHeart
                bookId={book.id}
                className={`${styles.actionButton} ${styles.heartButton}`}
                title={book.title}
              />
            </FeatureGate>
          )}
        </div>
      </div>

      <div className={styles.body}>
        {authorsText ? <span className={styles.authors}>{authorsText}</span> : null}
        <h3 className={styles.titleHeading}>
          <Link className={styles.titleLink} href={href}>
            {book.title}
          </Link>
        </h3>
        <div className={styles.foot}>
          <span className={priceClassName}>
            {formatMoney(book.finalPrice)}
            {hasDiscount ? <s className={styles.oldPrice}>{formatNumber(book.price)}</s> : null}
          </span>
        </div>
        {hasDiscount && book.discountEndsAt ? (
          <small className={styles.until}>
            {messages.countdown.until.replace('{date}', formatDate(book.discountEndsAt))}
          </small>
        ) : null}
      </div>
    </article>
  );
}
