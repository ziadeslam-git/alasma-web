'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { approveAdminPayment } from '@/modules/admin-payments';
import { useAuth } from '@/modules/auth';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_FLAGS, ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { ConflictDialog, keepMineWithFreshVersion } from '@/shared/ui/admin/conflict-dialog';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import {
  cancelAdminOrder,
  getAdminOrder,
  raiseAdminOrderAlert,
  shipAdminOrder,
  updateAdminOrderNote,
  type RaiseAlertInput,
  transitionAdminOrder,
  updateAdminOrderShipment,
  type ShipmentInput,
} from '../api/admin-order-details-api';
import { useAdminOrder } from '../hooks/use-admin-order';
import { toAllowedActions, TRANSITION_ORDER, type TransitionAction } from '../lib/order-actions';
import type { OrderIntent } from '../lib/order-modal';
import { getPrintableDocuments } from '../lib/printable-documents';
import listStyles from './admin-orders.module.css';
import { OrderActionBar } from './order-action-bar';
import styles from './order-details.module.css';
import { OrderCustomer, OrderReceipt } from './order-info-panels';
import { OrderItems } from './order-items';
import { OrderNotes } from './order-notes';
import { OrderTimeline } from './order-timeline';
import { OrdersSubNav } from './orders-sub-nav';
import { RaiseAlertDialog } from './raise-alert-dialog';
import { ShipmentForm, type ShipmentMode } from './shipment-form';

const copy = messages.admin.orderDetails;
const paymentsCopy = messages.admin.payments;
const roleNames: Record<string, string> = messages.admin.roles;

type Dialog = 'cancel' | TransitionAction | null;

// `embedded`: shown inside the floating sheet of the orders list, so the page's own sub-navigation is left out.
type DetailsProps = { embedded?: boolean; id: string; intent?: OrderIntent | null };

function OrderDetails({ embedded = false, id, intent = null }: DetailsProps) {
  const { user } = useAuth();
  const canChange = useCan(ADMIN_PERMISSIONS.ordersChangeStatus);
  const canCancel = useCan(ADMIN_PERMISSIONS.ordersCancel);
  const canAddNote = useCan(ADMIN_PERMISSIONS.ordersAddNote);
  const canRaiseAlert = useCan(ADMIN_PERMISSIONS.ordersRaiseAlert);
  // The Orders.Alerts flag: an Admin gets it only when it is on (absent = hidden), the owner also gets it when it is
  // off (present and disabled = the button is drawn faded).
  const alertsFlag = user?.features.find((feature) => feature.key === ADMIN_FLAGS.ordersAlerts);
  // The Orders.InvoicePrint flag gates the three printed pages: absent = no print button, off = drawn faded.
  const printFlag = user?.features.find(
    (feature) => feature.key === ADMIN_FLAGS.ordersInvoicePrint,
  );
  const { show } = useToast();
  const state = useAdminOrder(id);
  const { order } = state;
  const [dialog, setDialog] = useState<Dialog>(null);
  const [isAlertOpen, setAlertOpen] = useState(false);
  const [isApproveOpen, setApproveOpen] = useState(false);
  const canReview = useCan(ADMIN_PERMISSIONS.paymentsReview);
  // The payment the customer sent a proof for and nobody has reviewed yet: that is the one "confirm payment" approves.
  const submittedPayment = order?.payments.findLast((payment) => payment.status === 'Submitted');
  const [pendingShipment, setPendingShipment] = useState<ShipmentInput | null>(null);
  const allowed = useMemo(() => toAllowedActions(order?.allowedActions ?? []), [order]);
  const roleLabel = (user?.roles ?? []).map((role) => roleNames[role] ?? role).join(' / ');

  // Opened from a row's X or gear: ask that question as soon as the order says it is allowed (once).
  const nextAction = canChange ? TRANSITION_ORDER.find((action) => allowed.has(action)) : undefined;
  const asked: Dialog =
    intent === 'cancel'
      ? canCancel && allowed.has('cancel')
        ? 'cancel'
        : null
      : intent === 'status'
        ? (nextAction ?? null)
        : null;

  useEffect(() => {
    if (!asked) return;

    // After the sheet has placed its own first focus.
    const frame = requestAnimationFrame(() => {
      // Shipping needs the shipment form first, so it gets the focus instead of a question.
      if (asked === 'ship') document.getElementById('order-shipment-carrier')?.focus();
      else setDialog(asked);
    });

    return () => cancelAnimationFrame(frame);
  }, [asked]);

  if (state.isLoading) {
    return (
      <section aria-busy="true" className={styles.page}>
        {embedded ? null : <OrdersSubNav current="details" />}
        <div className={styles.state} role="status">
          <span className={styles.srOnly}>{copy.loading}</span>
          <Skeleton shape="block" size="lg" />
        </div>
      </section>
    );
  }

  if (state.error || !order) {
    const isMissing = state.error?.kind === 'not_found';

    return (
      <section className={styles.page}>
        {embedded ? null : <OrdersSubNav current="details" />}
        <div className={styles.state}>
          <EmptyState
            action={
              isMissing ? (
                <Link href="/admin/orders">
                  <Button variant="outline">{copy.backToList}</Button>
                </Link>
              ) : (
                <Button onClick={state.reload} variant="outline">
                  {copy.retry}
                </Button>
              )
            }
            description={isMissing ? copy.notFoundDescription : copy.errorDescription}
            icon="x"
            title={isMissing ? copy.notFoundTitle : copy.errorTitle}
            variant="error"
          />
        </div>
      </section>
    );
  }

  const isViewOnly = !canChange && !canCancel;
  const shipmentMode: ShipmentMode = isViewOnly
    ? 'locked'
    : canChange && allowed.has('ship')
      ? 'ship'
      : canChange && order?.status === 'Shipped'
        ? 'edit'
        : 'locked';

  async function runShipment(shipment: ShipmentInput) {
    if (shipmentMode === 'ship') {
      setPendingShipment(shipment);
      setDialog('ship');

      return;
    }

    await state.perform(() => updateAdminOrderShipment(id, shipment));
  }

  const shown = order;

  // PATCH replaces the note and answers with the order, so the page shows exactly what the API saved.
  async function saveNote(note: string): Promise<boolean> {
    const isSaved = await state.perform(() => updateAdminOrderNote(id, note));

    if (isSaved) show(copy.notes.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });

    return isSaved;
  }

  // POST alerts answers with the alert, not the order: the open-alerts banner is raised by one here, and the next load
  // of the order brings the API's own count.
  async function raiseAlert(alert: RaiseAlertInput) {
    const isRaised = await state.perform(async () => {
      await raiseAdminOrderAlert(id, alert);

      return { ...shown, openAlertsCount: shown.openAlertsCount + 1 };
    });

    if (isRaised)
      show(copy.alert.raised, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  // POST approve confirms the payment and the order together and answers with nothing, so the order is read again: the
  // page then shows what the backend did (payment Approved, order Confirmed, the buttons that follow).
  async function approvePayment() {
    const payment = submittedPayment;

    if (!payment) return;

    await state.perform(async () => {
      await approveAdminPayment(payment.id);

      return getAdminOrder(id);
    });
  }

  function focusShipment() {
    document.getElementById('order-shipment-carrier')?.focus();
  }

  function startTransition(action: TransitionAction) {
    if (action === 'ship') {
      focusShipment();

      return;
    }

    setDialog(action);
  }

  const dialogCopy = dialog && dialog !== 'cancel' ? copy.dialogs[dialog] : copy.dialogs.cancel;

  async function confirmDialog(reason: string) {
    if (dialog === 'cancel') {
      await state.perform(() => cancelAdminOrder(id, reason));
    } else if (dialog === 'ship' && pendingShipment) {
      await state.perform((rowVersion) => shipAdminOrder(id, rowVersion, pendingShipment));
    } else if (dialog === 'confirm' || dialog === 'deliver' || dialog === 'prepare') {
      const action = dialog;

      await state.perform((rowVersion) => transitionAdminOrder(id, action, rowVersion));
    }
  }

  return (
    <section className={embedded ? `${styles.page} ${styles.embedded}` : styles.page}>
      {embedded ? null : <OrdersSubNav current="details" />}
      <header className={listStyles.head}>
        <div>
          <h1 className={listStyles.title}>{copy.title.replace('{number}', order.orderNumber)}</h1>
          <p className={listStyles.subtitle}>
            {copy.subtitle
              .replace('{name}', order.address.recipientName)
              .replace('{date}', formatDate(order.createdAt))}
          </p>
        </div>
        <div className={styles.actions}>
          {printFlag && getPrintableDocuments(order).length > 0 ? (
            printFlag.isEnabled ? (
              <Link
                className={`${styles.btn} ${styles.soft} ${styles.pill}`}
                href={`${routes.admin}/orders/prints?order=${order.id}`}
              >
                <Icon name="list" size="sm" />
                {copy.print}
              </Link>
            ) : (
              <button
                className={`${styles.btn} ${styles.soft} ${styles.pill} ${styles.dis}`}
                disabled
                title={copy.soon}
                type="button"
              >
                <Icon name="list" size="sm" />
                {copy.print}
              </button>
            )
          ) : null}
          {canReview ? (
            <button
              aria-disabled={submittedPayment ? undefined : true}
              className={`${styles.btn} ${styles.dark} ${styles.pill} ${submittedPayment ? '' : styles.inert}`}
              disabled={!submittedPayment}
              onClick={() => setApproveOpen(true)}
              title={submittedPayment ? undefined : copy.confirmPaymentNone}
              type="button"
            >
              <Icon name="check" size="sm" />
              {copy.confirmPayment}
            </button>
          ) : isViewOnly ? (
            canRaiseAlert && alertsFlag ? (
              <button
                className={`${styles.btn} ${styles.dark} ${styles.pill} ${alertsFlag.isEnabled ? '' : styles.dis}`}
                disabled={!alertsFlag.isEnabled}
                onClick={() => setAlertOpen(true)}
                title={alertsFlag.isEnabled ? undefined : copy.soon}
                type="button"
              >
                <Icon name="bell" size="sm" />
                {copy.raiseAlert}
              </button>
            ) : null
          ) : null}
        </div>
      </header>
      {state.notice ? (
        <div className={`${styles.lockn} ${styles.bannerTop}`} role="alert">
          <Icon name="x" size="sm" />
          <span>{state.notice}</span>
        </div>
      ) : null}
      {order.requiresManualRefund ? (
        <div className={`${styles.lockn} ${styles.bannerTop}`} role="status">
          <Icon name="lock" size="sm" />
          <span>{copy.refundBanner}</span>
        </div>
      ) : null}
      {order.openAlertsCount > 0 ? (
        <div className={`${styles.lockn} ${styles.bannerTop}`} role="status">
          <Icon name="bell" size="sm" />
          <span>{copy.openAlerts.replace('{count}', String(order.openAlertsCount))}</span>
        </div>
      ) : null}
      <div className={styles.two}>
        <div className={styles.column}>
          <OrderItems order={order} />
          <OrderCustomer order={order} />
          <ShipmentForm
            key={order.rowVersion}
            mode={shipmentMode}
            onSubmit={runShipment}
            order={order}
          />
        </div>
        <div className={styles.sideColumn}>
          <OrderActionBar
            allowed={allowed}
            canCancel={canCancel}
            canChange={canChange}
            onCancel={() => setDialog('cancel')}
            onTransition={startTransition}
            order={order}
            roleLabel={roleLabel}
          />
          <OrderReceipt order={order} />
          <OrderNotes canAdd={canAddNote} onSave={saveNote} order={order} />
          <OrderTimeline order={order} />
        </div>
      </div>
      <ConfirmDialog
        confirmLabel={dialogCopy.action}
        description={dialogCopy.description}
        onConfirm={confirmDialog}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        open={dialog !== null}
        reason={
          dialog === 'cancel'
            ? {
                label: copy.dialogs.cancel.reasonLabel,
                mode: 'required',
                placeholder: copy.dialogs.cancel.reasonPlaceholder,
              }
            : undefined
        }
        title={dialogCopy.title}
        tone={dialog === 'cancel' ? 'danger' : 'normal'}
      />
      <RaiseAlertDialog onOpenChange={setAlertOpen} onSubmit={raiseAlert} open={isAlertOpen} />
      <ConfirmDialog
        confirmLabel={paymentsCopy.dialogs.approve.action}
        description={paymentsCopy.dialogs.approve.description}
        onConfirm={approvePayment}
        onOpenChange={setApproveOpen}
        open={isApproveOpen}
        title={paymentsCopy.dialogs.approve.title}
      />
      <ConflictDialog
        fields={[]}
        onKeepMine={async () => {
          const retry = state.conflict;

          if (!retry) return;

          await keepMineWithFreshVersion(
            () => getAdminOrder(id),
            async (rowVersion) => {
              state.replace(await retry(rowVersion));
            },
          );
        }}
        onLoadServer={async () => {
          state.replace(await getAdminOrder(id));
        }}
        onOpenChange={(open) => {
          if (!open) state.clearConflict();
        }}
        open={state.conflict !== null}
      />
    </section>
  );
}

// /admin/orders/{id}. The page and its request exist only after the permission check passes.
export function AdminOrderDetailsPage({ embedded, id, intent }: DetailsProps) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.ordersView}>
      <OrderDetails embedded={embedded} id={id} intent={intent} />
    </RequirePermission>
  );
}
