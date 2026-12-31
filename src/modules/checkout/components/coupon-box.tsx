'use client';

import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react';
import messages from '@/i18n/messages/ar.json';
import { CHECKOUT_COUPON_PARAM } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { Input } from '@/shared/ui/input';
import { previewCheckout } from '../api/preview';
import { useCheckout } from '../provider/checkout-provider';
import styles from './coupon-box.module.css';

// The code the customer applied in the cart arrives in the link. Read from window.location because useSearchParams would
// force a Suspense boundary on the statically rendered checkout page; this box only renders after the session is known.
function readLinkedCoupon(): string {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get(CHECKOUT_COUPON_PARAM)?.trim() ?? '';
}

export function CouponBox() {
  const {
    addressId,
    appliedCouponCode,
    setAppliedCouponCode,
    preview,
    setPreview,
    retryPreview,
    beginPreviewRequest,
    isCurrentPreviewRequest,
    setEmailUnconfirmed,
  } = useCheckout();
  const [code, setCode] = useState(readLinkedCoupon);
  const hasTriedLinkedCoupon = useRef(false);
  const [isPending, setPending] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState('');
  const text = messages.checkout;

  async function updateCoupon(couponCode: string | null) {
    if (addressId === null || pending.current) return;
    pending.current = true;
    const previous = preview;
    const version = beginPreviewRequest();
    setPreview({ status: 'loading' });
    setPending(true);
    setError('');
    try {
      const data = await previewCheckout({ addressId, zoneId: null, couponCode });
      if (!isCurrentPreviewRequest(version)) return;
      setAppliedCouponCode(couponCode);
      setPreview({ status: 'ok', data });
      if (!couponCode) setCode('');
    } catch (cause) {
      if (
        cause instanceof ApiError &&
        cause.status === 403 &&
        cause.code === 'email_not_confirmed'
      ) {
        setEmailUnconfirmed(true);
        return;
      }
      if (!isCurrentPreviewRequest(version)) return;
      // A refused coupon must not block the order: the summary from before the attempt comes back, and the reason stays
      // beside the field. With no summary to go back to, the preview is loaded again.
      if (previous.status === 'ok') setPreview(previous);
      else retryPreview();
      setError(cause instanceof ApiError ? getApiErrorMessage(cause) : text.previewError);
    } finally {
      pending.current = false;
      setPending(false);
    }
  }

  const applyLinkedCoupon = useEffectEvent(() => {
    if (code && !appliedCouponCode) void updateCoupon(code);
  });
  const isPreviewReady = preview.status === 'ok';
  useEffect(() => {
    if (!isPreviewReady || hasTriedLinkedCoupon.current || !readLinkedCoupon()) return;
    const timer = setTimeout(() => {
      hasTriedLinkedCoupon.current = true;
      applyLinkedCoupon();
    }, 0);
    return () => clearTimeout(timer);
  }, [isPreviewReady]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = code.trim();
    if (value) void updateCoupon(value);
  }

  return (
    <section className={styles.box}>
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.label}>
          <span className={styles.srOnly}>{text.couponLabel}</span>
          <Input
            onChange={(event) => {
              setCode(event.target.value);
              setError('');
            }}
            placeholder={text.couponLabel}
            value={code}
          />
        </label>
        <button
          className={styles.apply}
          disabled={isPending || addressId === null || !code.trim()}
          type="submit"
        >
          {text.couponApply}
        </button>
      </form>
      {appliedCouponCode ? (
        <p className={styles.applied}>
          {text.couponApplied}: <bdi>{appliedCouponCode}</bdi>{' '}
          <button
            className={styles.remove}
            disabled={isPending || addressId === null}
            onClick={() => void updateCoupon(null)}
            type="button"
          >
            {text.couponRemove}
          </button>
        </p>
      ) : null}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
