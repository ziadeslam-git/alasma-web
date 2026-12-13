'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { OrdersSubNav } from '@/modules/admin-orders';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';

import {
  approveAdminPayment,
  getAdminPaymentProof,
  rejectAdminPayment,
  type AdminPayment,
} from '../api/admin-payments-api';
import { usePaymentQueue, type CountValue } from '../hooks/use-payment-queue';
import { countExpiring } from '../lib/payment-time';
import styles from './admin-payments.module.css';
import { PaymentCard } from './payment-card';
import { PaymentsKpis, type PaymentKpiKey } from './payments-kpis';
import { ReceiptPreview, type Receipt } from './receipt-preview';

const copy = messages.admin.payments;
const WEB_LINK = /^https?:\/\//i;
const RECEIPT_MESSAGE_KINDS: ReadonlySet<string> = new Set([
  'forbidden',
  'not_found',
  'rate_limited',
]);

type Dialog = { kind: 'approve' | 'reject'; payment: AdminPayment } | null;

function PaymentQueue() {
  const canReview = useCan(ADMIN_PERMISSIONS.paymentsReview);
  const queue = usePaymentQueue('Submitted');
  const { list } = queue;
  const [dialog, setDialog] = useState<Dialog>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  async function openReceipt(payment: AdminPayment) {
    if (openingId) return;

    setOpeningId(payment.paymentId);
    queue.clearNotice();

    try {
      // The link is asked for here, at the click, shown in a dialog and dropped on close: never stored or logged.
      const { url } = await getAdminPaymentProof(payment.paymentId);

      if (!WEB_LINK.test(url)) throw new Error('Unsafe receipt link');

      setReceipt({ orderNumber: payment.orderNumber, url });
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (RECEIPT_MESSAGE_KINDS.has(mapped.kind)) {
        queue.setNotice(getAdminErrorMessage(mapped.messageKey));
      } else {
        queue.setNotice(copy.receiptError);
      }
    } finally {
      setOpeningId(null);
    }
  }

  async function confirmDialog(reason: string) {
    if (!dialog) return;

    const { kind, payment } = dialog;

    if (kind === 'approve') {
      await queue.perform(() => approveAdminPayment(payment.paymentId));
    } else {
      await queue.perform(() => rejectAdminPayment(payment.paymentId, reason));
    }
  }

  const loadError: CountValue = { state: 'error' };
  const loading: CountValue = { state: 'loading' };
  const kpis: Record<PaymentKpiKey, CountValue> = {
    confirmedToday: loadError,
    expiring: list
      ? {
          state: 'ready',
          value: countExpiring(
            list.items.map((payment) => payment.orderExpiresAt),
            queue.loadedAt,
          ),
        }
      : queue.error
        ? loadError
        : loading,
    rejected: queue.rejected,
    waiting: list ? { state: 'ready', value: list.totalCount } : queue.error ? loadError : loading,
  };

  return (
    <section className={styles.page}>
      <OrdersSubNav current="payments" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        {/* The frame's actions block: empty (no export or print endpoint for payments). */}
        <div aria-hidden="true" />
      </header>
      <PaymentsKpis values={kpis} />
      {queue.notice ? (
        <div className={styles.notice} role="alert">
          <Icon name="x" size="sm" />
          <span>{queue.notice}</span>
        </div>
      ) : null}
      {queue.isLoading ? (
        <div aria-busy="true" className={styles.state} role="status">
          <span className={styles.srOnly}>{copy.loading}</span>
          <Skeleton shape="block" size="lg" />
        </div>
      ) : null}
      {queue.error ? (
        <div className={styles.state}>
          <EmptyState
            action={
              <Button onClick={queue.reload} variant="outline">
                {copy.error.retry}
              </Button>
            }
            description={copy.error.description}
            icon="x"
            title={copy.error.title}
            variant="error"
          />
        </div>
      ) : null}
      {list && list.items.length === 0 ? (
        <div className={styles.state}>
          <EmptyState description={copy.empty.description} icon="check" title={copy.empty.title} />
        </div>
      ) : null}
      {list && list.items.length > 0 ? (
        <>
          <ul aria-label={copy.queueLabel} className={styles.grid}>
            {list.items.map((payment) => (
              <PaymentCard
                key={payment.paymentId}
                canReview={canReview && payment.status === 'Submitted'}
                isOpeningReceipt={openingId === payment.paymentId}
                now={queue.loadedAt}
                onApprove={() => setDialog({ kind: 'approve', payment })}
                onOpenReceipt={() => void openReceipt(payment)}
                onReject={() => setDialog({ kind: 'reject', payment })}
                payment={payment}
              />
            ))}
          </ul>
          {list.totalCount > list.items.length ? (
            <p className={styles.more}>
              {copy.more.replace('{count}', String(list.totalCount - list.items.length))}
            </p>
          ) : null}
        </>
      ) : null}
      <ReceiptPreview onClose={() => setReceipt(null)} receipt={receipt} />
      <ConfirmDialog
        confirmLabel={
          dialog?.kind === 'reject' ? copy.dialogs.reject.action : copy.dialogs.approve.action
        }
        description={
          dialog?.kind === 'reject'
            ? copy.dialogs.reject.description
            : copy.dialogs.approve.description
        }
        onConfirm={confirmDialog}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        open={dialog !== null}
        reason={
          dialog?.kind === 'reject'
            ? {
                label: copy.dialogs.reject.reasonLabel,
                mode: 'required',
                placeholder: copy.dialogs.reject.reasonPlaceholder,
              }
            : undefined
        }
        title={dialog?.kind === 'reject' ? copy.dialogs.reject.title : copy.dialogs.approve.title}
        tone={dialog?.kind === 'reject' ? 'danger' : 'normal'}
      />
    </section>
  );
}

// /admin/payments. Reading needs Orders.View; the approve and reject buttons need Payments.Review (checked in the card).
export function AdminPaymentsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.ordersView}>
      <PaymentQueue />
    </RequirePermission>
  );
}
