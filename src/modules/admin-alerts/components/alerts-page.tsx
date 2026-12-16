'use client';

import Link from 'next/link';
import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatDateTime } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import {
  DataTable,
  FilterBar,
  TablePagination,
  useTableUrlState,
  type DataTableColumn,
  type FilterDef,
} from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { resolveAlert, type AlertStatus, type AlertType, type OrderAlert } from '../api/alerts-api';
import { useAlerts } from '../hooks/use-alerts';
import styles from './alerts.module.css';
import { AlertsSubNav } from './alerts-sub-nav';

const copy = messages.admin.alertsPage;
const PAGE_SIZE = 10;
const STATUS_KEY = 'status';
const TYPE_KEY = 'type';
const SEARCH_KEY = 'q';
const MAX_SEARCH = 100;
const DEFAULT_STATUS: AlertStatus = 'Open';
const typeLabels: Record<string, string> = copy.types;
const statusLabels: Record<string, string> = copy.status;
// The kinds that become a message on the page (and a refresh: it was closed by someone else, or it is gone).
// Network, timeout and server errors are thrown back so the dialog stays open and the click can be repeated.
const MESSAGE_KINDS: ReadonlySet<string> = new Set([
  'business',
  'conflict',
  'forbidden',
  'not_found',
  'rate_limited',
  'validation',
]);

const ALERT_TYPES: readonly AlertType[] = [
  'PaymentMismatch',
  'SuspiciousOrder',
  'CustomerIssue',
  'Other',
];

const FILTERS: readonly FilterDef[] = [
  {
    key: SEARCH_KEY,
    label: copy.search,
    placeholder: copy.search,
    type: 'text',
  },
  {
    key: TYPE_KEY,
    label: copy.typeFilter,
    options: ALERT_TYPES.map((type) => ({ label: copy.types[type], value: type })),
    type: 'select',
  },
  {
    key: STATUS_KEY,
    label: copy.filterStatus,
    options: [
      { label: copy.status.Open, value: 'Open' },
      { label: copy.status.Resolved, value: 'Resolved' },
    ],
    type: 'select',
  },
];

function readStatus(value: string | undefined): AlertStatus {
  return value === 'Resolved' ? 'Resolved' : DEFAULT_STATUS;
}

function AlertsBody() {
  const { show } = useToast();
  const canResolve = useCan(ADMIN_PERMISSIONS.alertsResolve);
  const table = useTableUrlState(FILTERS, PAGE_SIZE);
  const status = readStatus(table.state.values[STATUS_KEY]);
  const search = table.state.values[SEARCH_KEY]?.slice(0, MAX_SEARCH);
  const type = ALERT_TYPES.find((item) => item === table.state.values[TYPE_KEY]);
  const isFiltered = search !== undefined || type !== undefined;
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [target, setTarget] = useState<OrderAlert | null>(null);
  const alerts = useAlerts(
    { q: search, status, type },
    table.state.page,
    table.state.pageSize,
    reloadKey,
  );
  const reload = () => setReloadKey((count) => count + 1);

  async function confirmResolve(note: string) {
    if (!target) return;

    try {
      await resolveAlert(target.id, note);
      setNotice(null);
      show(copy.resolved, { closeLabel: messages.admin.toastClose, kind: 'success' });
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (!MESSAGE_KINDS.has(mapped.kind)) throw cause;

      setNotice(getAdminErrorMessage(mapped.messageKey));
    }

    reload();
  }

  const columns: DataTableColumn<OrderAlert>[] = [
    {
      cell: (row) => row.raisedByName,
      header: copy.columns.from,
      id: 'from',
      priority: 'low',
    },
    {
      cell: (row) => (
        <span className={styles.what}>
          <b>{typeLabels[row.type] ?? row.type}</b>
          <span>{row.message}</span>
          <small className={styles.meta} dir="ltr">
            {row.orderNumber}
          </small>
          {row.status === 'Resolved' && row.resolutionNote ? (
            <small className={styles.note}>
              {copy.resolutionNote.replace('{note}', row.resolutionNote)}
            </small>
          ) : null}
        </span>
      ),
      header: copy.columns.alert,
      id: 'alert',
      isPrimary: true,
    },
    {
      cell: (row) => formatDateTime(row.createdAt),
      header: copy.columns.when,
      id: 'when',
    },
    {
      cell: (row) => (
        <span
          className={`${styles.chip} ${row.status === 'Open' ? styles.chipOpen : styles.chipDone}`}
        >
          {statusLabels[row.status] ?? row.status}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (row) => (
        <span className={styles.acts}>
          {canResolve && row.status === 'Open' ? (
            <Button leadingIcon="check" onClick={() => setTarget(row)} size="sm" variant="soft">
              {copy.resolve}
            </Button>
          ) : null}
          <Link className={styles.openLink} href={`${routes.admin}/orders/${row.orderId}`}>
            {copy.openOrder}
          </Link>
        </span>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];

  const data = alerts.data;

  return (
    <section className={styles.page}>
      <AlertsSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>
      {notice ? (
        <div className={styles.notice} role="alert">
          <Icon name="x" size="sm" />
          <span>{notice}</span>
        </div>
      ) : null}
      <section aria-label={copy.listLabel} className={styles.panel}>
        <div className={styles.toolbar}>
          <FilterBar
            filters={FILTERS}
            onChange={table.setFilters}
            values={{ ...table.state.values, [STATUS_KEY]: status }}
          />
        </div>
        <DataTable
          columns={columns}
          getRowKey={(row) => String(row.id)}
          isError={alerts.error !== null}
          isFiltered={isFiltered}
          isLoading={alerts.isLoading}
          onRetry={alerts.retry}
          rows={data?.items ?? []}
          skeletonRows={PAGE_SIZE}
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
      </section>
      <ConfirmDialog
        confirmLabel={copy.dialog.action}
        description={copy.dialog.description.replace('{order}', target?.orderNumber ?? '')}
        onConfirm={confirmResolve}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        open={target !== null}
        reason={{
          label: copy.dialog.noteLabel,
          mode: 'required',
          placeholder: copy.dialog.notePlaceholder,
        }}
        title={copy.dialog.title}
      />
    </section>
  );
}

// /admin/alerts. Reading needs Alerts.View (and the Orders.Alerts feature, which the menu already checks); the resolve
// button needs Alerts.Resolve, so an Admin with only the first sees the list without it.
export function AdminAlertsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.alertsView}>
      <AlertsBody />
    </RequirePermission>
  );
}
