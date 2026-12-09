'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { AddToCartButton } from '@/modules/cart';
import { isLive } from '@/shared/config/features';
import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import styles from './book-details-view.module.css';

// The quantity stepper, "add to cart" and "buy now" of design/Product.dc.html. The API checks the stock.
export function PurchaseControls({ bookId, title }: { bookId: number; title: string }) {
  const text = messages.catalog.detail.actions;
  const [quantity, setQuantity] = useState(1);

  return (
    <>
      <div aria-label={text.quantity} className={styles.quantity} role="group">
        <button
          aria-label={text.increaseQty}
          onClick={() => setQuantity(quantity + 1)}
          type="button"
        >
          <Icon name="plus" size="sm" />
        </button>
        <span aria-live="polite">{formatNumber(quantity)}</span>
        <button
          aria-label={text.decreaseQty}
          disabled={quantity === 1}
          onClick={() => setQuantity(quantity - 1)}
          type="button"
        >
          <Icon name="minus" size="sm" />
        </button>
      </div>
      <AddToCartButton
        bookId={bookId}
        className={`${styles.optionBtn} ${styles.primaryAction}`}
        quantity={quantity}
        showText
        title={title}
      />
      {isLive('buy-now') ? (
        <AddToCartButton
          bookId={bookId}
          buyNow
          className={`${styles.optionBtn} ${styles.secondaryAction}`}
          quantity={quantity}
          title={title}
        />
      ) : null}
    </>
  );
}
