'use client';

import { useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  approveAdminReview,
  deleteAdminReview,
  rejectAdminReview,
  REVIEW_STATUSES,
  type AdminReview,
} from '../api/reviews-api';
import { STATUS_KEY, useReviews } from '../hooks/use-reviews';
import { buildReviewColumns } from './reviews-columns';
import styles from './reviews.module.css';

const copy = messages.admin.reviewsPage;

type Pending = { kind: 'delete' | 'hide'; review: AdminReview };

function Kpi({ label }: { label: string }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiLabel}>{label}</span>
      <b className={styles.kpiValue}>
        <span aria-hidden="true">—</span>
        <span className={styles.srOnly}>{copy.kpiUnavailable}</span>
      </b>
    </div>
  );
}

function ReviewsList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isFiltered, isLoading, reload, table } = useReviews();
  const { show } = useToast();
  const [pending, setPending] = useState<Pending | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const toast = (message: string, kind: 'error' | 'success') =>
    show(message, { closeLabel: messages.admin.toastClose, kind });

  async function approve(review: AdminReview) {
    setBusyId(review.id);

    try {
      await approveAdminReview(review.id);
      toast(copy.approved, 'success');
      reload();
    } catch (cause) {
      toast(getAdminErrorMessage(mapApiError(cause).messageKey), 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function confirm() {
    if (!pending) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      if (pending.kind === 'hide') await rejectAdminReview(pending.review.id);
      else await deleteAdminReview(pending.review.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    toast(pending.kind === 'hide' ? copy.hidden : copy.deleted, 'success');
    reload();
  }

  const columns = useMemo(
    () =>
      buildReviewColumns({
        busyId,
        onApprove: (review) => void approve(review),
        onDelete: (review) => setPending({ kind: 'delete', review }),
        onHide: (review) => setPending({ kind: 'hide', review }),
      }),
    // `approve` only reads stable setters and `reload`; the columns change with the busy row.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busyId],
  );
  const isDelete = pending?.kind === 'delete';
  const name = pending?.review.reviewerName ?? '';

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.kpis.pending} />
        <Kpi label={copy.kpis.approved} />
        <Kpi label={copy.kpis.hidden} />
        <Kpi label={copy.kpis.average} />
      </section>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          {/* The API has no text search: drawn like the frame, inert. */}
          <div className={styles.search}>
            <span aria-hidden="true" className={styles.searchIcon}>
              <Icon name="search" size="sm" />
            </span>
            <Input
              aria-label={copy.searchLabel}
              disabled
              placeholder={copy.searchPlaceholder}
              title={copy.soon}
            />
          </div>
          <Select
            aria-label={copy.filterStatus}
            className={styles.statusSelect}
            value={table.state.values[STATUS_KEY] ?? ''}
            onChange={(event) => table.setFilters({ [STATUS_KEY]: event.target.value || null })}
          >
            <option value="">{copy.filterStatus}</option>
            {REVIEW_STATUSES.map((status) => (
              <option key={status} value={status}>
                {copy.status[status]}
              </option>
            ))}
          </Select>
        </div>
        <DataTable
          columns={columns}
          getRowKey={(review) => String(review.id)}
          isError={error !== null}
          isFiltered={isFiltered}
          isLoading={isLoading}
          onRetry={reload}
          rows={data?.items ?? []}
          skeletonRows={table.state.pageSize}
        />
        {data && data.items.length > 0 ? (
          <TablePagination
            buildHref={table.buildHref}
            onPageSizeChange={table.setPageSize}
            pagination={{
              hasNext: data.hasNextPage ?? false,
              page: data.page,
              pageSize: data.pageSize,
              total: data.totalCount,
            }}
            rowsOnPage={data.items.length}
            showPageSize={false}
          />
        ) : null}
      </div>
      <ConfirmDialog
        confirmLabel={isDelete ? copy.deleteConfirm : copy.hideConfirm}
        description={isDelete ? copy.deleteBody : copy.hideBody}
        open={pending !== null}
        title={(isDelete ? copy.deleteTitle : copy.hideTitle).replace('{name}', name)}
        tone="danger"
        onConfirm={confirm}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPending(null);
        }}
      />
    </section>
  );
}

// /admin/reviews: Reviews.Moderate. `subNav` is the books sub-navigation, passed in by the route.
export function AdminReviewsPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.reviewsModerate}>
      <ReviewsList subNav={subNav} />
    </RequirePermission>
  );
}
