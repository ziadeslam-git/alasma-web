'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Modal } from '@/shared/ui/modal';
import { Skeleton } from '@/shared/ui/skeleton';

import styles from './admin-payments.module.css';

const copy = messages.admin.payments;

export type Receipt = { orderNumber: string; url: string };

// The image behind the signed link is a download for a tab, but an <img> shows it. A plain <img> on purpose: the
// private link must not go through the image optimiser. The link lives only while the dialog is open.
function ReceiptImage({ orderNumber, url }: Receipt) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  if (state === 'failed') return <p role="alert">{copy.receiptError}</p>;

  return (
    <>
      {state === 'loading' ? <Skeleton shape="block" size="lg" /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={copy.receiptFor.replace('{number}', orderNumber)}
        className={styles.receiptImage}
        onError={() => setState('failed')}
        onLoad={() => setState('ready')}
        referrerPolicy="no-referrer"
        src={url}
      />
      <a className={styles.receiptDownload} href={url} rel="noopener noreferrer">
        {copy.downloadReceipt}
      </a>
    </>
  );
}

export function ReceiptPreview({
  receipt,
  onClose,
}: {
  receipt: Receipt | null;
  onClose: () => void;
}) {
  return (
    <Modal
      closeLabel={messages.admin.toastClose}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      open={receipt !== null}
      title={copy.receiptTitle.replace('{number}', receipt?.orderNumber ?? '')}
    >
      {receipt ? <ReceiptImage {...receipt} key={receipt.url} /> : null}
    </Modal>
  );
}
