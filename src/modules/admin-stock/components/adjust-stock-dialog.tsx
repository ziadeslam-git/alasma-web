'use client';

import { useId, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api/api-error';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Select, Textarea } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';
import { useToast } from '@/shared/ui/toast';

import {
  adjustAdminBookStock,
  type StockAdjustmentType,
  type StockMovement,
} from '../api/admin-stock-api';
import {
  canDecrease,
  isLargeDecrease,
  MAX_REASON,
  parseQuantity,
  STOCK_ADJUSTMENT_TYPES,
  toQuantityDelta,
  type StockDirection,
} from '../lib/stock-rules';
import styles from './admin-stock.module.css';

const copy = messages.admin.stock.adjustDialog;
const typeLabels = messages.admin.stock.types;

export type AdjustStockDialogProps = {
  book: { id: number; stockQuantity: number; title: string };
  onAdjusted: (movement: StockMovement) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

// The answer of a failed adjustment, in Arabic. A refusal for too little stock names the quantity the server says is
// available; every other failure uses the shared text of its code.
function failureText(cause: unknown): string {
  if (cause instanceof ApiError && cause.code === 'stock_insufficient') {
    if (cause.availableQuantity !== undefined) {
      return copy.insufficient.replace('{available}', formatNumber(cause.availableQuantity));
    }
  }

  return getAdminErrorMessage(mapApiError(cause).messageKey);
}

// "Adjust stock" (task 16): there is no field for the new number, only a documented movement: type + quantity +
// reason. An Adjustment may also decrease; a decrease above 50 asks once more before it is sent.
export function AdjustStockDialog({
  book,
  onAdjusted,
  onOpenChange,
  open,
}: AdjustStockDialogProps) {
  const { show } = useToast();
  const inFlight = useRef(false);
  const reasonCounterId = useId();
  const [type, setType] = useState<StockAdjustmentType>('Purchase');
  const [direction, setDirection] = useState<StockDirection>('increase');
  const [quantityText, setQuantityText] = useState('');
  const [reason, setReason] = useState('');
  const [isChecked, setChecked] = useState(false);
  const [isConfirming, setConfirming] = useState(false);
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const quantity = parseQuantity(quantityText);
  const trimmedReason = reason.trim();
  const isReasonValid = trimmedReason.length > 0 && trimmedReason.length <= MAX_REASON;
  const delta = quantity === null ? null : toQuantityDelta(type, direction, quantity);

  function reset() {
    setType('Purchase');
    setDirection('increase');
    setQuantityText('');
    setReason('');
    setChecked(false);
    setConfirming(false);
    setError(null);
  }

  function handleOpenChange(next: boolean) {
    if (!next && inFlight.current) return;
    if (!next) reset();

    onOpenChange(next);
  }

  function changeType(next: StockAdjustmentType) {
    setType(next);
    setConfirming(false);
    if (!canDecrease(next)) setDirection('increase');
  }

  async function send() {
    if (delta === null || inFlight.current) return;

    inFlight.current = true;
    setPending(true);
    setError(null);

    try {
      const movement = await adjustAdminBookStock(book.id, {
        quantityDelta: delta,
        reason: trimmedReason,
        type,
      });

      reset();
      onOpenChange(false);
      show(copy.saved.replace('{stockAfter}', formatNumber(movement.stockAfter)), {
        closeLabel: messages.admin.toastClose,
        kind: 'success',
      });
      onAdjusted(movement);
    } catch (cause) {
      setConfirming(false);
      setError(failureText(cause));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function submit() {
    setChecked(true);

    if (delta === null || !isReasonValid) return;

    if (isLargeDecrease(delta) && !isConfirming) {
      setConfirming(true);

      return;
    }

    void send();
  }

  const footer = isConfirming ? (
    <div className={styles.footer}>
      <Button disabled={isPending} variant="outline" onClick={() => setConfirming(false)}>
        {copy.back}
      </Button>
      <Button loading={isPending} onClick={submit}>
        {copy.confirmDecrease}
      </Button>
    </div>
  ) : (
    <div className={styles.footer}>
      <Button disabled={isPending} variant="outline" onClick={() => handleOpenChange(false)}>
        {copy.cancel}
      </Button>
      <Button loading={isPending} onClick={submit}>
        {copy.submit}
      </Button>
    </div>
  );

  return (
    <Modal
      closeLabel={copy.close}
      description={copy.description.replace('{quantity}', formatNumber(book.stockQuantity))}
      footer={footer}
      onOpenChange={handleOpenChange}
      open={open}
      title={isConfirming ? copy.confirmTitle : `${copy.title}: ${book.title}`}
    >
      {isConfirming && delta !== null ? (
        <p className={styles.hint} role="alert">
          {copy.confirmBody.replace('{quantity}', formatNumber(Math.abs(delta)))}
        </p>
      ) : (
        <div className={styles.form}>
          <Field label={copy.type}>
            <Select
              disabled={isPending}
              value={type}
              onChange={(event) => changeType(event.target.value as StockAdjustmentType)}
            >
              {STOCK_ADJUSTMENT_TYPES.map((item) => (
                <option key={item} value={item}>
                  {typeLabels[item]}
                </option>
              ))}
            </Select>
          </Field>
          {canDecrease(type) ? (
            <Field label={copy.direction}>
              <Select
                disabled={isPending}
                value={direction}
                onChange={(event) => setDirection(event.target.value as StockDirection)}
              >
                <option value="increase">{copy.increase}</option>
                <option value="decrease">{copy.decrease}</option>
              </Select>
            </Field>
          ) : null}
          <Field
            error={isChecked && quantity === null ? copy.quantityInvalid : undefined}
            hint={copy.quantityHint}
            label={copy.quantity}
            required
          >
            <Input
              disabled={isPending}
              inputMode="numeric"
              value={quantityText}
              onChange={(event) => setQuantityText(event.target.value)}
            />
          </Field>
          <Field
            error={isChecked && !isReasonValid ? copy.reasonRequired : undefined}
            label={copy.reason}
            required
          >
            <Textarea
              aria-describedby={reasonCounterId}
              disabled={isPending}
              maxLength={MAX_REASON}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            <span className={styles.counter} id={reasonCounterId}>
              {copy.reasonCounter
                .replace('{count}', String(reason.length))
                .replace('{max}', String(MAX_REASON))}
            </span>
          </Field>
        </div>
      )}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}
