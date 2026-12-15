'use client';

import { useEffect, useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatNumber } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  approveBookRequest,
  getBookRequestCounts,
  type BookRequestCounts,
} from '../api/book-requests-api';
import {
  KIND_KEY,
  REQUEST_KINDS,
  REQUEST_STATUSES,
  STATUS_KEY,
  useBookRequests,
} from '../hooks/use-book-requests';
import { buildBookRequestColumns } from './book-request-columns';
import { BookRequestDrawer } from './book-request-drawer';
import styles from './book-requests.module.css';
import { RejectDialog } from './reject-dialog';

const copy = messages.admin.bookRequestsPage;
// Answers that mean the call was understood and refused (already decided, stale book, a rule): the dialog closes and a
// toast says why. Anything else (network, server) keeps it open so the owner can try again.
const REFUSED_KINDS = ['forbidden', 'business', 'conflict', 'not_found', 'validation'];

type Target = { id: number; title: string };
type ApproveTarget = Target & { changes?: Record<string, unknown> };

function Kpi({ label, value }: { label: string; value: number | null }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiLabel}>{label}</span>
      <b className={styles.kpiValue}>
        {value === null ? (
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

function BookRequestsList() {
  const { data, error, isFiltered, isLoading, reload, table } = useBookRequests();
  const { show } = useToast();
  // Publisher staff see only their own requests, and cannot decide them.
  const canDecide = useCan(ADMIN_PERMISSIONS.rolesManage);
  const [viewId, setViewId] = useState<number | null>(null);
  const [approving, setApproving] = useState<ApproveTarget | null>(null);
  const [rejecting, setRejecting] = useState<Target | null>(null);
  const [detailsReload, setDetailsReload] = useState(0);
  const [counts, setCounts] = useState<BookRequestCounts | null>(null);
  const countsKey = data?.items.map((item) => `${item.id}${item.status}`).join() ?? '';
  const columns = useMemo(() => buildBookRequestColumns((item) => setViewId(item.id)), []);

  useEffect(() => {
    let isActive = true;

    getBookRequestCounts()
      .then((next) => isActive && setCounts(next))
      .catch(() => isActive && setCounts(null));

    return () => {
      isActive = false;
    };
  }, [countsKey]);

  function refresh() {
    reload();
    setDetailsReload((count) => count + 1);
  }

  function toast(text: string, kind: 'success' | 'error') {
    show(text, { closeLabel: messages.admin.toastClose, kind });
  }

  async function confirmApprove() {
    if (!approving) return;

    try {
      await approveBookRequest(approving.id, approving.changes);
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (!REFUSED_KINDS.includes(mapped.kind)) throw new Error(mapped.messageKey);

      toast(getAdminErrorMessage(mapped.messageKey), 'error');
      refresh();

      return;
    }

    toast(copy.approved, 'success');
    refresh();
  }

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{canDecide ? copy.title : copy.ownTitle}</h1>
          <p className={styles.subtitle}>{canDecide ? copy.subtitle : copy.ownSubtitle}</p>
        </div>
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.status.Pending} value={counts?.pending ?? null} />
        <Kpi label={copy.status.Approved} value={counts?.approved ?? null} />
        <Kpi label={copy.status.Rejected} value={counts?.rejected ?? null} />
      </section>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <Select
            aria-label={copy.filterStatus}
            className={styles.select}
            value={table.state.values[STATUS_KEY] ?? ''}
            onChange={(event) => table.setFilters({ [STATUS_KEY]: event.target.value || null })}
          >
            <option value="">{copy.filterStatus}</option>
            {REQUEST_STATUSES.map((value) => (
              <option key={value} value={value}>
                {copy.status[value]}
              </option>
            ))}
          </Select>
          <Select
            aria-label={copy.filterKind}
            className={styles.select}
            value={table.state.values[KIND_KEY] ?? ''}
            onChange={(event) => table.setFilters({ [KIND_KEY]: event.target.value || null })}
          >
            <option value="">{copy.filterKind}</option>
            {REQUEST_KINDS.map((value) => (
              <option key={value} value={value}>
                {copy.kind[value]}
              </option>
            ))}
          </Select>
        </div>
        <DataTable
          columns={columns}
          getRowKey={(item) => String(item.id)}
          isError={error !== null}
          isFiltered={isFiltered}
          isLoading={isLoading}
          rows={data?.items ?? []}
          skeletonRows={table.state.pageSize}
          onRetry={reload}
        />
        {data && data.items.length > 0 ? (
          <TablePagination
            buildHref={table.buildHref}
            pagination={{
              hasNext: data.hasNextPage ?? false,
              page: data.page,
              pageSize: data.pageSize,
              total: data.totalCount,
            }}
            rowsOnPage={data.items.length}
            showPageSize={false}
            onPageSizeChange={table.setPageSize}
          />
        ) : null}
      </div>
      {viewId !== null ? (
        <BookRequestDrawer
          reloadCount={detailsReload}
          requestId={viewId}
          canDecide={canDecide}
          onApprove={(id, title, changes) => setApproving({ changes, id, title })}
          onClose={() => setViewId(null)}
          onReject={(id, title) => setRejecting({ id, title })}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.approve}
        description={approving ? copy.approveBody.replace('{title}', approving.title) : ''}
        open={approving !== null}
        title={copy.approveTitle}
        onConfirm={confirmApprove}
        onOpenChange={(open) => {
          if (!open) setApproving(null);
        }}
      />
      {rejecting ? (
        <RejectDialog
          target={rejecting}
          onClose={() => setRejecting(null)}
          onDone={() => {
            setRejecting(null);
            toast(copy.rejected, 'success');
            refresh();
          }}
        />
      ) : null}
    </section>
  );
}

// /admin/book-requests: Roles.Manage (the owner and the developer review what publisher staff send).
export function AdminBookRequestsPage() {
  return (
    <RequirePermission
      anyOf={[ADMIN_PERMISSIONS.rolesManage, ADMIN_PERMISSIONS.booksSubmitRequests]}
    >
      <BookRequestsList />
    </RequirePermission>
  );
}
