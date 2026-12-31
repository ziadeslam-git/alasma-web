'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import styles from './order-details.module.css';

const copy = messages.admin.orderDetails;
const EMPTY_META = ' ';
export const NOTE_MAX = 1000;

type OrderNotesProps = {
  // Orders.AddNote. Without it the field and the button are drawn disabled, as in the view-only frame.
  canAdd: boolean;
  // Resolves true when the note was saved, so the field can be cleared.
  onSave: (note: string) => Promise<boolean>;
  order: AdminOrderDetails;
};

// design/AdmOrder.dc.html "ملاحظات داخلية". The API keeps one note per order and PATCH replaces it, so a second note
// asks first ("هيتبدل النص كله") and names the text that will be replaced. The note is shown as plain text.
export function OrderNotes({ canAdd, onSave, order }: OrderNotesProps) {
  const [text, setText] = useState('');
  const [isConfirming, setConfirming] = useState(false);
  const [isPending, setPending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const note = text.trim();
  const isUsable = canAdd && !isPending && note.length > 0;

  async function save() {
    if (await onSave(note)) setText('');
  }

  // The first note has no dialog to show why the save was refused, so the reason is shown under the field.
  async function saveFirst() {
    setPending(true);
    setFailure(null);

    try {
      await save();
    } catch (cause) {
      setFailure(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setPending(false);
    }
  }

  function start() {
    if (!isUsable) return;

    if (order.adminNotes) {
      setConfirming(true);

      return;
    }

    void saveFirst();
  }

  return (
    <section aria-labelledby="order-notes-title" className={`${styles.panel} ${styles.panelNext}`}>
      <h2 className={styles.panelTitle} id="order-notes-title">
        {copy.notes.title}
      </h2>
      {order.adminNotes ? (
        <div className={styles.tl}>
          <div>
            <i />
            <span>
              {order.adminNotes}
              {/* The frame draws the author and the time here; the API sends the text only, so the line is empty. */}
              <small aria-hidden="true">{EMPTY_META}</small>
            </span>
          </div>
        </div>
      ) : null}
      <textarea
        aria-label={copy.notes.title}
        className={`${styles.field} ${styles.note}`}
        disabled={!canAdd}
        maxLength={NOTE_MAX}
        onChange={(event) => setText(event.target.value)}
        placeholder={copy.notes.placeholder}
        title={canAdd ? undefined : copy.soon}
        value={text}
      />
      {failure ? (
        <p className={styles.fieldError} role="alert">
          {failure}
        </p>
      ) : null}
      <div className={styles.note}>
        <button
          aria-disabled={isUsable ? undefined : true}
          className={`${styles.btn} ${styles.soft} ${canAdd ? '' : styles.dis}`}
          disabled={!canAdd}
          onClick={start}
          type="button"
        >
          {copy.notes.add}
        </button>
      </div>
      <ConfirmDialog
        confirmLabel={copy.notes.dialog.action}
        description={copy.notes.dialog.description.replace('{current}', order.adminNotes ?? '')}
        onConfirm={save}
        onOpenChange={setConfirming}
        open={isConfirming}
        title={copy.notes.dialog.title}
      />
    </section>
  );
}
