'use client';

import type { CSSProperties } from 'react';

import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminReview, ReviewStatus } from '../api/reviews-api';
import styles from './reviews.module.css';

const copy = messages.admin.reviewsPage;

const chipClass: Record<ReviewStatus, string> = {
  Approved: styles.chipOk ?? '',
  Pending: styles.chipWait ?? '',
  Rejected: styles.chipNo ?? '',
};

export type ReviewHandlers = {
  busyId: number | null;
  isAllSelected: boolean;
  isSelected: (id: number) => boolean;
  onToggle: (id: number) => void;
  onToggleAll: () => void;
  onApprove: (review: AdminReview) => void;
  onDelete: (review: AdminReview) => void;
  onHide: (review: AdminReview) => void;
};

// The columns of design/AdmReviews.dc.html. The frame's «العنوان» column shows the title (when the reader gave one) over the comment;
// the select boxes pick pending reviews for the bulk bar. Approve and hide are for a pending review (the API answers
// 422 review_not_pending for any other); the delete button is not in the frame (the task asks for a permanent delete with a confirm).
export function buildReviewColumns(handlers: ReviewHandlers): DataTableColumn<AdminReview>[] {
  return [
    {
      cell: (review) => (
        <input
          aria-label={`${copy.selectRow}: ${review.reviewerName}`}
          checked={handlers.isSelected(review.id)}
          className={styles.checkbox}
          disabled={review.status !== 'Pending'}
          type="checkbox"
          onChange={() => handlers.onToggle(review.id)}
        />
      ),
      header: copy.selectRow,
      headerContent: (
        <input
          aria-label={copy.selectAll}
          checked={handlers.isAllSelected}
          className={styles.checkbox}
          type="checkbox"
          onChange={handlers.onToggleAll}
        />
      ),
      id: 'select',
      isSelection: true,
    },
    {
      cell: (review) => <b>{review.reviewerName}</b>,
      header: copy.columns.customer,
      id: 'customer',
    },
    { cell: (review) => review.bookTitle, header: copy.columns.book, id: 'book' },
    {
      cell: (review) => (
        <span
          aria-label={formatNumber(review.rating)}
          className={styles.stars}
          role="img"
          style={{ '--rating': review.rating } as CSSProperties}
        />
      ),
      header: copy.columns.rating,
      id: 'rating',
    },
    {
      cell: (review) =>
        review.title || review.comment ? (
          <>
            {review.title ? <b className={styles.reviewHeading}>{review.title}</b> : null}
            {review.comment ? (
              <span className={styles.comment} title={review.comment}>
                {review.comment}
              </span>
            ) : null}
          </>
        ) : (
          <span className={styles.muted}>{copy.noComment}</span>
        ),
      header: copy.columns.comment,
      id: 'comment',
    },
    {
      cell: (review) => (
        <span className={`${styles.chip} ${chipClass[review.status]}`}>
          {copy.status[review.status]}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (review) => {
        const isBusy = handlers.busyId === review.id;

        return (
          <>
            <button
              aria-label={`${copy.approve}: ${review.reviewerName}`}
              className={styles.iconButton}
              disabled={isBusy || review.status !== 'Pending'}
              type="button"
              onClick={() => handlers.onApprove(review)}
            >
              <Icon name="check" size="sm" />
            </button>
            <button
              aria-label={`${copy.hide}: ${review.reviewerName}`}
              className={styles.iconButton}
              disabled={isBusy || review.status !== 'Pending'}
              type="button"
              onClick={() => handlers.onHide(review)}
            >
              <Icon name="eye" size="sm" />
            </button>
            <button
              aria-label={`${copy.delete}: ${review.reviewerName}`}
              className={styles.iconButton}
              disabled={isBusy}
              type="button"
              onClick={() => handlers.onDelete(review)}
            >
              <Icon name="trash" size="sm" />
            </button>
          </>
        );
      },
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
