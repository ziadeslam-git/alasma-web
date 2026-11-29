'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { Button } from '@/shared/ui/button';

import type { StockMovement } from '../api/admin-stock-api';
import { AdjustStockDialog } from './adjust-stock-dialog';
import styles from './admin-stock.module.css';
import { MovementsList } from './movements-list';

const copy = messages.admin.stock;

export type BookStockActionsProps = {
  book: { id: number; stockQuantity: number; title: string };
  // True while the book is deleted or the form has unsaved edits: an adjustment re-reads the book, so it waits.
  disabled: boolean;
  isDeleted: boolean;
  onAdjusted: (movement: StockMovement) => void;
};

// The buttons under the stock card of the book edit page (Books.ManageStock): adjust, and the movements log.
export function BookStockActions({ book, disabled, isDeleted, onAdjusted }: BookStockActionsProps) {
  const canManage = useCan(ADMIN_PERMISSIONS.booksManageStock);
  const [isAdjusting, setAdjusting] = useState(false);
  const [isHistoryOpen, setHistoryOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!canManage) return null;

  function adjusted(movement: StockMovement) {
    setRefreshKey((key) => key + 1);
    onAdjusted(movement);
  }

  return (
    <div>
      <div className={styles.cardActions}>
        <Button disabled={disabled} size="sm" type="button" onClick={() => setAdjusting(true)}>
          {copy.adjust}
        </Button>
        <Button
          size="sm"
          type="button"
          variant="outline"
          onClick={() => setHistoryOpen((isOpen) => !isOpen)}
        >
          {isHistoryOpen ? copy.card.hideHistory : copy.card.openHistory}
        </Button>
      </div>
      {disabled && !isDeleted ? <p className={styles.lockHint}>{copy.card.dirtyHint}</p> : null}
      {isHistoryOpen ? (
        <div className={styles.cardHistory}>
          <MovementsList bookId={book.id} refreshKey={refreshKey} />
        </div>
      ) : null}
      <AdjustStockDialog
        book={book}
        open={isAdjusting}
        onAdjusted={adjusted}
        onOpenChange={setAdjusting}
      />
    </div>
  );
}
