'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { downloadBlob, getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { exportSubscribers, SUBSCRIBER_STATUSES } from '../api/subscribers-api';
import { SEARCH_KEY, STATUS_KEY, toExportQuery, useSubscribers } from '../hooks/use-subscribers';
import { fallbackExportName } from '../lib/export-name';
import { buildSubscriberColumns } from './subscribers-columns';
import styles from './newsletter.module.css';

const copy = messages.admin.newsletterPage;
const SEARCH_DEBOUNCE_MS = 300;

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

function NewsletterList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isFiltered, isLoading, reload, table } = useSubscribers();
  const { show } = useToast();
  const [isExportOpen, setExportOpen] = useState(false);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const columns = useMemo(() => buildSubscriberColumns(), []);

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
          <button className={styles.exportButton} type="button" onClick={() => setExportOpen(true)}>
            <Icon name="list" size="sm" />
            {copy.export}
          </button>
        </div>
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.kpis.subscribers} />
        <Kpi label={copy.kpis.newThisMonth} />
        <Kpi label={copy.kpis.unsubscribed} />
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
