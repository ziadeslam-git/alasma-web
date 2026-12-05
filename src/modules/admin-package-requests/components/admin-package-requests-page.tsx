'use client';

import { useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, DateRangePicker, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { setRequestStatus, type RequestStatus } from '../api/requests-api';
import { usePackageOptions } from '../hooks/use-package-options';
import {
  FROM_KEY,
  MAX_RANGE_DAYS,
  PACKAGE_KEY,
  SEARCH_KEY,
  STATUS_KEY,
  TO_KEY,
  useRequests,
} from '../hooks/use-requests';
import { REQUEST_STATUSES } from '../lib/transitions';
import { buildRequestColumns } from './requests-columns';
import { RequestDetailsDrawer } from './request-details-drawer';
import { RequestsSubNav } from './requests-sub-nav';
import styles from './requests.module.css';

const copy = messages.admin.requestsPage;
const SEARCH_DEBOUNCE_MS = 300;
// Answers that mean the call was understood and refused: the dialog closes and a toast says why (the panel is read
// again). Anything else (network, server) keeps the dialog open so the owner can try again.
const REFUSED_KINDS = ['forbidden', 'business', 'conflict', 'not_found', 'validation'];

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

type Transition = { from: RequestStatus; id: number; to: RequestStatus };

function RequestsList() {
  const { data, error, isFiltered, isLoading, reload, table } = useRequests();
  const packages = usePackageOptions();
  const { show } = useToast();
  const [viewId, setViewId] = useState<number | null>(null);
  const [transition, setTransition] = useState<Transition | null>(null);
  const [detailsReload, setDetailsReload] = useState(0);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const columns = useMemo(() => buildRequestColumns({ onView: (item) => setViewId(item.id) }), []);

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => table.setFilters({ [SEARCH_KEY]: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  function refresh() {
    reload();
    setDetailsReload((count) => count + 1);
  }

  async function confirmTransition() {
    if (!transition) return;

    try {
      await setRequestStatus(transition.id, transition.to);
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (!REFUSED_KINDS.includes(mapped.kind)) throw new Error(mapped.messageKey);

      show(getAdminErrorMessage(mapped.messageKey), {
        closeLabel: messages.admin.toastClose,
        kind: 'error',
      });
      refresh();

      return;
    }

    show(copy.transition.done, { closeLabel: messages.admin.toastClose, kind: 'success' });
    refresh();
  }

  return (
    <section className={styles.page}>
      <RequestsSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.kpis.new} />
        <Kpi label={copy.kpis.review} />
        <Kpi label={copy.kpis.accepted} />
        <Kpi label={copy.kpis.rejected} />
      </section>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <span aria-hidden="true" className={styles.searchIcon}>
              <Icon name="search" size="sm" />
            </span>
            <Input
              aria-label={copy.searchLabel}
              placeholder={copy.searchLabel}
              type="search"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
            />
          </div>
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
          {packages.length > 0 ? (
            <Select
              aria-label={copy.filterPackage}
              className={styles.select}
              value={table.state.values[PACKAGE_KEY] ?? ''}
              onChange={(event) => table.setFilters({ [PACKAGE_KEY]: event.target.value || null })}
            >
              <option value="">{copy.filterPackage}</option>
              {packages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </Select>
          ) : null}
          <DateRangePicker
            from={table.state.values[FROM_KEY] ?? ''}
            label={copy.filterDates}
            maxDays={MAX_RANGE_DAYS}
            to={table.state.values[TO_KEY] ?? ''}
            onChange={(range) =>
              table.setFilters({ [FROM_KEY]: range.from || null, [TO_KEY]: range.to || null })
            }
          />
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
        <RequestDetailsDrawer
          reloadCount={detailsReload}
          requestId={viewId}
          onChanged={refresh}
          onClose={() => setViewId(null)}
          onTransition={setTransition}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.transition.confirm}
        description={
          transition
            ? copy.transition.body
                .replace('{from}', copy.status[transition.from])
                .replace('{to}', copy.status[transition.to])
            : ''
        }
        open={transition !== null}
        title={copy.transition.title}
        tone={transition?.to === 'Rejected' ? 'danger' : 'normal'}
        onConfirm={confirmTransition}
        onOpenChange={(open) => {
          if (!open) setTransition(null);
        }}
      />
    </section>
  );
}

// /admin/publishing-requests: PackageRequests.Manage (the route hides itself when Publishing.ManuscriptRequests is off).
export function AdminPackageRequestsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.packageRequestsManage}>
      <RequestsList />
    </RequirePermission>
  );
}
