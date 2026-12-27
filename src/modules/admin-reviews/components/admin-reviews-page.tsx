'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatNumber } from '@/shared/lib/format';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  approveAdminReview,
  bulkDecideReviews,
  type BulkReviewAction,
  deleteAdminReview,
  getAdminReviewCounts,
  rejectAdminReview,
  REVIEW_STATUSES,
  type AdminReview,
  type AdminReviewCounts,
} from '../api/reviews-api';
import { SEARCH_KEY, STATUS_KEY, useReviews } from '../hooks/use-reviews';
import { buildReviewColumns } from './reviews-columns';
import styles from './reviews.module.css';
import { SEARCH_DEBOUNCE_MS } from '@/shared/config/timing';

const copy = messages.admin.reviewsPage;

type Pending = { kind: 'delete' | 'hide'; review: AdminReview };

function Kpi({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiLabel}>{label}</span>
      <b className={styles.kpiValue}>
        {value === undefined || value === null ? (
          <>
            <span aria-hidden="true">—</span>
            <span className={styles.srOnly}>{copy.kpiUnavailable}</span>
          </>
        ) : (
          formatNumber(value)
        )}
      </b>
    </div>
  );
}

function ReviewsList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isFiltered, isLoading, reload, table } = useReviews();
  const { show } = useToast();
  const [pending, setPending] = useState<Pending | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [counts, setCounts] = useState<AdminReviewCounts | null>(null);
  const [chosen, setChosen] = useState<ReadonlySet<number>>(new Set());
  const [isBulkBusy, setBulkBusy] = useState(false);
  const [isBulkHideOpen, setBulkHideOpen] = useState(false);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The cards follow the list: they are read again after every change.
  const countsKey = data?.items.map((review) => `${review.id}${review.status}`).join() ?? '';

  useEffect(() => {
    let isActive = true;

    getAdminReviewCounts()
      .then((next) => isActive && setCounts(next))
      .catch(() => isActive && setCounts(null));

    return () => {
      isActive = false;
    };
  }, [countsKey]);

  // Only the pending reviews of the page can be chosen; a change of page or filter drops the others.
  const pendingIds = (data?.items ?? [])
    .filter((review) => review.status === 'Pending')
    .map((review) => review.id);
  const pendingKey = pendingIds.join();
  const selectedIds = pendingIds.filter((id) => chosen.has(id));
  const isAllSelected = pendingIds.length > 0 && selectedIds.length === pendingIds.length;

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => table.setFilters({ [SEARCH_KEY]: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    );
  }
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

  // Approve runs at once; hide goes through the confirm dialog. Failures come back per review, never as one error.
  async function decideBulk(action: BulkReviewAction) {
    const result = await bulkDecideReviews(selectedIds, action);
    const failed = result.failed.length;
    const message =
      failed === 0 ? copy.bulk.done : result.updated === 0 ? copy.bulk.none : copy.bulk.partial;

    toast(
      message
        .replace('{updated}', formatNumber(result.updated))
        .replace('{failed}', formatNumber(failed)),
      failed === 0 ? 'success' : 'error',
    );
    setChosen(new Set());
    reload();
  }

  async function approveBulk() {
    setBulkBusy(true);

    try {
      await decideBulk('Approve');
    } catch (cause) {
      toast(getAdminErrorMessage(mapApiError(cause).messageKey), 'error');
    } finally {
      setBulkBusy(false);
    }
  }

  async function hideBulk() {
    try {
      await decideBulk('Reject');
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }
  }

  const columns = useMemo(
    () =>
      buildReviewColumns({
        busyId,
        isAllSelected,
        isSelected: (id) => chosen.has(id),
        onToggle: (id) =>
          setChosen((current) => {
            const next = new Set(current);

            if (!next.delete(id)) next.add(id);

            return next;
          }),
        onToggleAll: () => setChosen(isAllSelected ? new Set() : new Set(pendingIds)),
        onApprove: (review) => void approve(review),
        onDelete: (review) => setPending({ kind: 'delete', review }),
        onHide: (review) => setPending({ kind: 'hide', review }),
      }),
    // `approve` only reads stable setters and `reload`; the columns change with the busy row.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busyId, chosen, isAllSelected, pendingKey],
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
        <Kpi label={copy.kpis.pending} value={counts?.pending} />
        <Kpi label={copy.kpis.approved} value={counts?.approved} />
        <Kpi label={copy.kpis.hidden} value={counts?.rejected} />
        <Kpi label={copy.kpis.average} value={counts?.averageRating} />
      </section>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <span aria-hidden="true" className={styles.searchIcon}>
              <Icon name="search" size="sm" />
            </span>
            <Input
              aria-label={copy.searchLabel}
              maxLength={100}
              placeholder={copy.searchPlaceholder}
              type="search"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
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
        {selectedIds.length > 0 ? (
          <div aria-label={copy.bulk.label} className={styles.bulk} role="group">
            <span>{copy.bulk.selected.replace('{count}', formatNumber(selectedIds.length))}</span>
            <Button loading={isBulkBusy} onClick={() => void approveBulk()}>
              {copy.bulk.approve}
            </Button>
            <Button variant="outline" onClick={() => setBulkHideOpen(true)}>
              {copy.bulk.hide}
            </Button>
            <button className={styles.bulkClear} type="button" onClick={() => setChosen(new Set())}>
              {copy.bulk.clear}
            </button>
          </div>
        ) : null}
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
      <ConfirmDialog
        confirmLabel={copy.bulk.hideConfirm}
        description={copy.hideBody}
        open={isBulkHideOpen}
        title={copy.bulk.hideTitle.replace('{count}', formatNumber(selectedIds.length))}
        tone="danger"
        onConfirm={hideBulk}
        onOpenChange={setBulkHideOpen}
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
