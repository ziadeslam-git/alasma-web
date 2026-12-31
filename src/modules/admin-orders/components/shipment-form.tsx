'use client';

import { useId, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatDate } from '@/shared/lib/format';

import type { AdminOrderDetails, ShipmentInput } from '../api/admin-order-details-api';
import styles from './order-details.module.css';

const copy = messages.admin.orderDetails.shipping;

export const CARRIER_FIELD_ID = 'order-shipment-carrier';
export const SHIPMENT_MAX_LENGTH = 100;

// 'ship' = the order is Preparing and the user may ship it; 'edit' = it is Shipped and the user may change the
// shipment; 'view' = the values are shown and nothing can be changed; 'locked' = the user may only look (the frame's
// disabled save button is drawn).
export type ShipmentMode = 'edit' | 'locked' | 'ship' | 'view';

type ShipmentFormProps = {
  mode: ShipmentMode;
  onSubmit: (shipment: ShipmentInput) => Promise<void> | void;
  order: AdminOrderDetails;
};

// design/AdmOrder.dc.html "الشحن اليدوي": the carrier, the tracking number and the save button. The frame's two date
// shipped date box is not drawn (owner's complaint: it looked editable): the server sets it. The expected delivery date
// is the owner's to choose.
export function ShipmentForm({ mode, onSubmit, order }: ShipmentFormProps) {
  const shipment = order.shipment;
  const [carrier, setCarrier] = useState(shipment?.carrierName ?? '');
  const [tracking, setTracking] = useState(shipment?.trackingNumber ?? '');
  const [expected, setExpected] = useState(shipment?.expectedDeliveryDate ?? '');
  const [hasTried, setTried] = useState(false);
  const inFlight = useRef(false);
  const [isPending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const errorId = useId();
  const isEditable = mode === 'ship' || mode === 'edit';
  const isMissing = carrier.trim() === '' || tracking.trim() === '';

  async function submit() {
    setTried(true);

    if (isMissing || inFlight.current) return;

    inFlight.current = true;
    setPending(true);
    setFailure(null);

    try {
      await onSubmit({
        carrierName: carrier.trim(),
        // Always sent: the API clears the date when it is left out.
        expectedDeliveryDate: expected || null,
        trackingNumber: tracking.trim(),
      });
    } catch (cause) {
      // No dialog stays open here, so the reason is shown above the button that was pressed.
      setFailure(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="order-shipment-title"
      className={`${styles.panel} ${styles.panelNext}`}
    >
      <h2 className={styles.panelTitle} id="order-shipment-title">
        {copy.title}
      </h2>
      <div className={styles.fg}>
        <label className={styles.lbl}>
          {copy.carrier}
          <input
            aria-describedby={hasTried && isMissing ? errorId : undefined}
            aria-invalid={hasTried && carrier.trim() === ''}
            className={styles.field}
            id={CARRIER_FIELD_ID}
            maxLength={SHIPMENT_MAX_LENGTH}
            onChange={(event) => setCarrier(event.target.value)}
            placeholder={copy.carrierPlaceholder}
            readOnly={!isEditable}
            type="text"
            value={carrier}
          />
        </label>
        <label className={styles.lbl}>
          {copy.tracking}
          <input
            aria-invalid={hasTried && tracking.trim() === ''}
            className={styles.field}
            dir="ltr"
            maxLength={SHIPMENT_MAX_LENGTH}
            onChange={(event) => setTracking(event.target.value)}
            placeholder={copy.trackingPlaceholder}
            readOnly={!isEditable}
            type="text"
            value={tracking}
          />
        </label>
        <label className={styles.lbl}>
          {copy.expected}
          <input
            className={styles.field}
            onChange={(event) => setExpected(event.target.value)}
            readOnly={!isEditable}
            type="date"
            value={expected}
          />
        </label>
      </div>
      <p className={styles.hint}>
        {shipment?.shippedAt
          ? copy.shippedOn.replace('{date}', formatDate(shipment.shippedAt))
          : copy.shippedAuto}
      </p>
      {hasTried && isMissing ? (
        <p className={styles.fieldError} id={errorId} role="alert">
          {copy.required}
        </p>
      ) : null}
      {failure ? (
        <p className={styles.fieldError} role="alert">
          {failure}
        </p>
      ) : null}
      {isEditable ? (
        <div className={styles.formActions}>
          <button
            className={`${styles.btn} ${styles.outline}`}
            disabled={isPending}
            onClick={submit}
            type="button"
          >
            {mode === 'ship' ? copy.ship : copy.save}
          </button>
        </div>
      ) : null}
      {mode === 'locked' ? (
        <div className={styles.formActions}>
          <button
            className={`${styles.btn} ${styles.outline} ${styles.dis}`}
            disabled
            type="button"
          >
            {copy.save}
          </button>
        </div>
      ) : null}
    </section>
  );
}
