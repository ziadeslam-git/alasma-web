'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import messages from '@/i18n/messages/ar.json';
import { UnconfirmedEmailBanner } from '@/modules/account';
import { getAuthApi } from '@/modules/auth';
import { useCart } from '@/modules/cart';
import { routes } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { Skeleton } from '@/shared/ui/skeleton';
import { AddressStep } from './address-step';
import { CouponBox } from './coupon-box';
import { NotesField } from './notes-field';
import { OrderSummary } from './order-summary';
import { PaymentMethodPicker } from './payment-method-picker';
import { CheckoutSteps } from './checkout-steps';
import { PlaceOrderButton } from './place-order';
import { useCheckout } from '../provider/checkout-provider';
import styles from './checkout-page.module.css';

type Confirmation = 'loading' | 'confirmed' | 'unconfirmed' | 'error';

export function CheckoutPage() {
  const router = useRouter();
  const { cart, isLoading, error, refresh } = useCart();
  const { isEmailUnconfirmed } = useCheckout();
  const [confirmation, setConfirmation] = useState<Confirmation>('loading');
  const [confirmationError, setConfirmationError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const hasCheckedCart = useRef(false);
  useEffect(() => {
    let isActive = true;
    void getAuthApi()
      .me()
      .then((user) => {
        if (isActive) setConfirmation(user.emailConfirmed ? 'confirmed' : 'unconfirmed');
      })
      .catch((cause: unknown) => {
        if (!isActive) return;
        if (
          cause instanceof ApiError &&
          cause.status === 403 &&
          cause.code === 'email_not_confirmed'
        ) {
          setConfirmation('unconfirmed');
          return;
        }
        setConfirmationError(
          cause instanceof ApiError ? getApiErrorMessage(cause) : messages.apiErrors.generic,
        );
        setConfirmation('error');
      });
    return () => {
      isActive = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (hasCheckedCart.current || isLoading || !cart) return;
    hasCheckedCart.current = true;
    if (cart.items.length === 0) router.replace(routes.cart);
  }, [cart, isLoading, router]);

  const isCartEmailUnconfirmed =
    error instanceof ApiError && error.status === 403 && error.code === 'email_not_confirmed';
  const isUnconfirmed =
    confirmation === 'unconfirmed' || isEmailUnconfirmed || isCartEmailUnconfirmed;

  return (
    <div className={styles.page}>
      <CheckoutSteps />
      <h1 className={styles.srOnly}>{messages.checkout.title}</h1>
      {isUnconfirmed ? <UnconfirmedEmailBanner /> : null}
      {confirmation === 'error' ? (
        <>
          <p className={styles.alert} role="alert">
            {confirmationError}
          </p>
          <button
            className={styles.retry}
            onClick={() => {
              setConfirmation('loading');
              setAttempt((value) => value + 1);
            }}
            type="button"
          >
            {messages.checkout.retry}
          </button>
        </>
      ) : null}
      {confirmation === 'loading' || isLoading ? <Skeleton shape="card" /> : null}
      {confirmation === 'confirmed' && !isUnconfirmed && error ? (
        <>
          <p className={styles.alert} role="alert">
            {error instanceof ApiError ? getApiErrorMessage(error) : messages.apiErrors.generic}
          </p>
          <button className={styles.retry} onClick={() => void refresh()} type="button">
            {messages.checkout.retry}
          </button>
        </>
      ) : null}
      {confirmation === 'confirmed' &&
      !isUnconfirmed &&
      !isLoading &&
      !error &&
      Boolean(cart?.items.length) ? (
        <div className={styles.columns}>
          <div className={styles.steps}>
            <AddressStep />
            <PaymentMethodPicker />
            <NotesField />
          </div>
          <div className={styles.summary}>
            <OrderSummary cartItems={cart?.items} couponSlot={<CouponBox />} />
            <PlaceOrderButton />
          </div>
        </div>
      ) : null}
    </div>
  );
}
