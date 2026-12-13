'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminPaymentProof, ReceiptPreview, type Receipt } from '@/modules/admin-payments';

import styles from './order-details.module.css';

const copy = messages.admin.orderDetails.receipt;
const WEB_LINK = /^https?:\/\//i;

async function fetchLink(paymentId: string): Promise<string> {
  const { url } = await getAdminPaymentProof(paymentId);

  if (!WEB_LINK.test(url)) throw new Error('Unsafe receipt link');

  return url;
}

// The proof image inside the receipt box (Ziad's decision: seen here, not downloaded to be seen). The signed link lives
// a few minutes, so opening and downloading ask for a fresh one.
export function OrderProof({ paymentId, orderNumber }: { paymentId: string; orderNumber: string }) {
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [isFailed, setFailed] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    let isActive = true;

    fetchLink(paymentId).then(
      (url) => isActive && setThumbnail(url),
      () => isActive && setFailed(true),
    );

    return () => {
      isActive = false;
    };
  }, [paymentId]);

  async function withLink(apply: (url: string) => void) {
    try {
      setFailed(false);
      apply(await fetchLink(paymentId));
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className={styles.proof}>
      <button
        aria-label={copy.view}
        className={styles.receipt}
        onClick={() => void withLink((url) => setReceipt({ orderNumber, url }))}
        type="button"
      >
        {thumbnail && !isFailed ? (
          // A private signed link: it must not go through the image optimiser.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            className={styles.proofImage}
            onError={() => setFailed(true)}
            referrerPolicy="no-referrer"
            src={thumbnail}
          />
        ) : isFailed ? (
          copy.failed
        ) : (
          copy.loading
        )}
      </button>
      <button
        aria-label={copy.download}
        className={styles.proofDownload}
        onClick={() => void withLink((url) => window.location.assign(url))}
        title={copy.download}
        type="button"
      >
        <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 24 24" width="20">
          <path
            d="M12 4v11m-5-5 5 5 5-5M5 20h14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
          />
        </svg>
      </button>
      <ReceiptPreview onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}
