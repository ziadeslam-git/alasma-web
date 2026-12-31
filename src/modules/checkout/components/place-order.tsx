'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import messages from '@/i18n/messages/ar.json';
import { UnconfirmedEmailBanner } from '@/modules/account';
import { notifyCartChanged, useCart } from '@/modules/cart';
import { checkoutSuccessRoute, routes } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icon';
import { createOrder } from '../api/create-order';
import { useCheckout } from '../provider/checkout-provider';
import styles from './place-order.module.css';

export function PlaceOrderButton() {
  const router = useRouter();
  const { cart, error: cartError } = useCart();
  const {
    addressId,
    appliedCouponCode,
    paymentMethod,
    notes,
    preview,
    isEmailUnconfirmed,
    getPurchaseKey,
    clearPurchaseAttempt,
    setEmailUnconfirmed,
    transferHoldHours,
  } = useCheckout();
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [hasMismatch, setMismatch] = useState(false);
  const [isUnconfirmed, setUnconfirmed] = useState(false);
  const isSubmitting = useRef(false);
  const missingId = useId();

  useEffect(() => {
    if (
      cartError instanceof ApiError &&
      cartError.status === 403 &&
      cartError.code === 'email_not_confirmed'
    ) {
      setUnconfirmed(true);
      setEmailUnconfirmed(true);
    }
  }, [cartError, setEmailUnconfirmed]);

  async function submit() {
    if (
      isSubmitting.current ||
      !cart ||
      addressId === null ||
      !paymentMethod ||
      preview.status !== 'ok'
    )
      return;
    isSubmitting.current = true;
    setPending(true);
    setError(null);
    setMismatch(false);
    setUnconfirmed(false);
    try {
      const key = await getPurchaseKey(cart.items);
      const body = {
        addressId,
        couponCode: appliedCouponCode,
        paymentMethod,
        notes: notes || null,
      };
      let order;
      try {
        order = await createOrder(body, key);
      } catch (cause) {
        if (!(cause instanceof ApiError) || cause.code !== 'idempotency_in_progress') throw cause;
        await new Promise<void>((resolve) =>
          setTimeout(resolve, (cause.retryAfterSeconds ?? 1) * 1000),
        );
        order = await createOrder(body, key);
      }
      clearPurchaseAttempt();
      notifyCartChanged();
      router.push(checkoutSuccessRoute(order.id));
    } catch (cause) {
      const failure = cause instanceof ApiError ? cause : new ApiError({ kind: 'unknown' });
      if (failure.status === 403 && failure.code === 'email_not_confirmed') {
        setUnconfirmed(true);
        setEmailUnconfirmed(true);
      } else if (failure.code === 'idempotency_key_mismatch') {
        clearPurchaseAttempt();
        setMismatch(true);
      } else setError(failure);
    } finally {
      isSubmitting.current = false;
      setPending(false);
    }
  }

  // A disabled button always says what is missing.
  const missingText =
    addressId === null
      ? messages.checkout.missingAddress
      : !paymentMethod
        ? messages.checkout.missingPayment
        : preview.status === 'error'
          ? messages.checkout.missingPreview
          : null;

  return (
    <div className={styles.wrap}>
      {isUnconfirmed && !isEmailUnconfirmed ? <UnconfirmedEmailBanner /> : null}
      {hasMismatch ? (
        <p className={styles.alert} role="alert">
          {messages.checkout.confirmAgain}
        </p>
      ) : null}
      {error ? (
        <div className={styles.alert} role="alert">
          <p>{getApiErrorMessage(error)}</p>
          {error.books?.length ? (
            <ul>
              {error.books.map((book) => (
                <li key={book.bookId}>
                  {book.title} ·{' '}
                  {messages.cart.available.replace('{count}', formatNumber(book.availableQuantity))}
                </li>
              ))}
            </ul>
          ) : null}
          {error.items?.length ? (
            <ul>
              {error.items.map((item) => (
                <li key={item.itemId}>{item.title}</li>
              ))}
            </ul>
          ) : null}
          {error.code === 'stock_insufficient' || error.code === 'cart_has_unavailable_items' ? (
            <Link className={styles.link} href={routes.cart}>
              {messages.checkout.returnToCart}
            </Link>
          ) : null}
        </div>
      ) : null}
      <Button
        aria-describedby={missingText ? missingId : undefined}
        fullWidth
        size="lg"
        trailingIcon="arrow"
        variant="primary"
        disabled={
          isPending ||
          isUnconfirmed ||
          Boolean(isEmailUnconfirmed) ||
          !cart ||
          addressId === null ||
          !paymentMethod ||
          preview.status !== 'ok'
        }
        onClick={() => void submit()}
      >
        {isPending ? messages.checkout.placingOrder : messages.checkout.placeOrder}
      </Button>
      {missingText ? (
        <p className={styles.missing} id={missingId}>
          {missingText}
        </p>
      ) : null}
      {paymentMethod === 'ManualTransfer' && transferHoldHours ? (
        <p className={styles.hold}>
          <Icon name="shield" size="sm" />
          <span>
            {messages.checkout.holdNote.replace('{hours}', formatNumber(transferHoldHours))}
          </span>
        </p>
      ) : null}
    </div>
  );
}
