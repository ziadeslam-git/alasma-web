'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { downloadBlob, getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  BULK_DELETE_MAX,
  bulkDeleteSubscribers,
  deleteSubscriber,
  exportSubscribers,
  getSubscriberStats,
  SUBSCRIBER_STATUSES,
  type Subscriber,
  type SubscriberStats,
} from '../api/subscribers-api';
import { SEARCH_KEY, STATUS_KEY, toExportQuery, useSubscribers } from '../hooks/use-subscribers';
import { fallbackExportName } from '../lib/export-name';
import { buildSubscriberColumns } from './subscribers-columns';
import styles from './newsletter.module.css';
import { SEARCH_DEBOUNCE_MS } from '@/shared/config/timing';

const copy = messages.admin.newsletterPage;
const NO_SELECTION: ReadonlySet<number> = new Set();

type Removal = { kind: 'one'; subscriber: Subscriber } | { kind: 'many' };

function Kpi({ label, value }: { label: string; value?: number }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiLabel}>{label}</span>
      <b className={styles.kpiValue}>
        {value === undefined ? (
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

function NewsletterList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isFiltered, isLoading, reload, table } = useSubscribers();
  const { show } = useToast();
  const [isExportOpen, setExportOpen] = useState(false);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canDelete = useCan(ADMIN_PERMISSIONS.usersManage);
  const [stats, setStats] = useState<SubscriberStats | null>(null);
  // A selection belongs to the page it was made on: a new page or filter (a new answer) starts empty.
  const [selection, setSelection] = useState<{ ids: ReadonlySet<number>; page: unknown }>({
    ids: new Set(),
    page: null,
  });
  const selected = selection.page === data ? selection.ids : NO_SELECTION;
  const setSelected = useCallback(
    (ids: ReadonlySet<number>) => setSelection({ ids, page: data }),
    [data],
  );
  const [removal, setRemoval] = useState<Removal | null>(null);
  const rows = useMemo(() => data?.items ?? [], [data]);
  const [statsKey, setStatsKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    getSubscriberStats()
      .then((next) => isActive && setStats(next))
      .catch(() => isActive && setStats(null));

    return () => {
      isActive = false;
    };
  }, [statsKey]);

  const columns = useMemo(
    () =>
      buildSubscriberColumns({
        canDelete,
        onDelete: (subscriber) => setRemoval({ kind: 'one', subscriber }),
        onToggle: (id) => {
          const next = new Set(selected);

          if (!next.delete(id)) next.add(id);
          setSelected(next);
        },
        onToggleAll: (isChecked) =>
          setSelected(new Set(isChecked ? rows.map((row) => row.id) : [])),
        rows,
        selected,
      }),
    [canDelete, rows, selected, setSelected],
  );

  async function confirmRemoval() {
    if (!removal) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      if (removal.kind === 'one') await deleteSubscriber(removal.subscriber.id);
      else await bulkDeleteSubscribers([...selected]);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    show(removal.kind === 'one' ? copy.deleted : copy.bulkDeleted, {
      closeLabel: messages.admin.toastClose,
      kind: 'success',
    });
    setSelected(new Set());
    setStatsKey((count) => count + 1);
    reload();
  }

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => table.setFilters({ [SEARCH_KEY]: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  // A failure is thrown to the dialog, which keeps itself open and shows the message. The file is read with the
  // Bearer token and saved from a Blob; nothing about it (name, content, address) is logged or stored.
  async function confirmExport() {
    try {
      const file = await exportSubscribers(toExportQuery(table.state), fallbackExportName());

      downloadBlob(file.blob, file.fileName);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    show(copy.exported, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          {canDelete && selected.size > 0 ? (
            <button
              className={styles.exportButton}
              disabled={selected.size > BULK_DELETE_MAX}
              type="button"
              onClick={() => setRemoval({ kind: 'many' })}
            >
              <Icon name="trash" size="sm" />
              {copy.bulkDelete.replace('{count}', formatNumber(selected.size))}
            </button>
          ) : null}
          <button className={styles.exportButton} type="button" onClick={() => setExportOpen(true)}>
            <Icon name="list" size="sm" />
            {copy.export}
          </button>
        </div>
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.kpis.subscribers} value={stats?.active} />
        <Kpi label={copy.kpis.newThisMonth} value={stats?.newLast30Days} />
        <Kpi label={copy.kpis.unsubscribed} value={stats?.unsubscribed} />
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
            className={styles.statusSelect}
            value={table.state.values[STATUS_KEY] ?? ''}
            onChange={(event) => table.setFilters({ [STATUS_KEY]: event.target.value || null })}
          >
            <option value="">{copy.filterStatus}</option>
            {SUBSCRIBER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {copy.status[status]}
              </option>
            ))}
          </Select>
        </div>
        <DataTable
          columns={columns}
          getRowKey={(subscriber) => String(subscriber.id)}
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
        confirmLabel={copy.removeConfirm}
        description={copy.removeBody}
        open={removal !== null}
        title={
          removal?.kind === 'one'
            ? copy.removeTitle.replace('{email}', removal.subscriber.email)
            : copy.bulkRemoveTitle.replace('{count}', formatNumber(selected.size))
        }
        tone="danger"
        onConfirm={confirmRemoval}
        onOpenChange={(isOpen) => {
          if (!isOpen) setRemoval(null);
        }}
      />
      <ConfirmDialog
        confirmLabel={copy.exportConfirm}
        description={copy.exportBody}
        open={isExportOpen}
        title={copy.exportTitle}
        onConfirm={confirmExport}
        onOpenChange={setExportOpen}
      />
    </section>
  );
}

// /admin/newsletter: Subscribers.View (the route hides itself when the Marketing.Newsletter flag is off). `subNav` is
// the content sub-navigation, passed in by the route.
export function AdminNewsletterPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.subscribersView}>
      <NewsletterList subNav={subNav} />
    </RequirePermission>
  );
}
