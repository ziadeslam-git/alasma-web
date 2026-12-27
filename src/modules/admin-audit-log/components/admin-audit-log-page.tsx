'use client';

import { useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { downloadBlob, getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, DateRangePicker, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { exportAuditLogs, retryEmail, type AuditItem, type EmailItem } from '../api/audit-api';
import {
  ACTION_KEY,
  ENTITY_KEY,
  FROM_KEY,
  SEARCH_KEY,
  STATUS_KEY,
  TO_KEY,
  toAuditExportQuery,
  USER_KEY,
  VIEW_KEY,
  useLogs,
} from '../hooks/use-log';
import { fallbackExportName } from '../lib/export-name';
import { AUDIT_ACTIONS, EMAIL_STATUSES, LOG_VIEWS, MAX_RANGE_DAYS } from '../lib/log-view';
import { AuditDetailsDialog } from './audit-details-dialog';
import { AuditSubNav } from './audit-sub-nav';
import styles from './audit.module.css';
import { buildAuditColumns, buildEmailColumns } from './log-columns';
import { SEARCH_DEBOUNCE_MS } from '@/shared/config/timing';

const copy = messages.admin.auditPage;
// Answers that mean the call was understood and refused: the dialog closes and a toast says why (the list is read
// again). Anything else (network, server) keeps the dialog open so the owner can try again.
const REFUSED_KINDS = ['forbidden', 'business', 'conflict', 'not_found', 'validation', 'retry'];

function LogList() {
  const { audit, emails, staff, table, view } = useLogs();
  const { show } = useToast();
  const [retrying, setRetrying] = useState<EmailItem | null>(null);
  const [viewing, setViewing] = useState<AuditItem | null>(null);
  const [isExportOpen, setExportOpen] = useState(false);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = view === 'audit' ? audit : emails;
  const isFiltered = [
    ENTITY_KEY,
    SEARCH_KEY,
    USER_KEY,
    ACTION_KEY,
    STATUS_KEY,
    FROM_KEY,
    TO_KEY,
  ].some((key) => (table.state.values[key] ?? '') !== '');
  // The date picker blocks a longer range itself; this is the API refusing one anyway (400).
  const isRangeRefused = active.error?.kind === 'validation';
  const auditColumns = useMemo(() => buildAuditColumns({ onDetails: setViewing }), []);
  const emailColumns = useMemo(() => buildEmailColumns({ onRetry: setRetrying }), []);

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => table.setFilters({ [SEARCH_KEY]: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  // A failure is thrown to the dialog, which keeps itself open and shows the message. The file is read with the Bearer
  // token and saved from a Blob; nothing about it is logged or stored.
  async function confirmExport() {
    try {
      const file = await exportAuditLogs(toAuditExportQuery(table.state), fallbackExportName());

      downloadBlob(file.blob, file.fileName);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    show(copy.exported, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  function onView(next: string) {
    setSearch('');
    table.setFilters({
      [ACTION_KEY]: null,
      [ENTITY_KEY]: null,
      [SEARCH_KEY]: null,
      [USER_KEY]: null,
      [STATUS_KEY]: null,
      [VIEW_KEY]: next === 'emails' ? 'emails' : null,
    });
  }

  async function confirmRetry() {
    if (!retrying) return;

    try {
      await retryEmail(retrying.id);
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (!REFUSED_KINDS.includes(mapped.kind)) throw new Error(mapped.messageKey);

      show(getAdminErrorMessage(mapped.messageKey), {
        closeLabel: messages.admin.toastClose,
        kind: 'error',
      });
      emails.reload();

      return;
    }

    show(copy.emails.queued, { closeLabel: messages.admin.toastClose, kind: 'success' });
    emails.reload();
  }

  const data = active.data;
  const pagination = data
    ? {
        hasNext: data.hasNextPage ?? false,
        page: data.page,
        pageSize: data.pageSize,
        total: data.totalCount,
      }
    : null;

  return (
    <section className={styles.page}>
      <AuditSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        {view === 'audit' ? (
          <div className={styles.actionsRow}>
            <button className={styles.softButton} type="button" onClick={() => setExportOpen(true)}>
              <Icon name="list" size="sm" />
              {copy.export}
            </button>
          </div>
        ) : null}
      </header>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <Select
            aria-label={copy.viewLabel}
            className={styles.select}
            value={view}
            onChange={(event) => onView(event.target.value)}
          >
            {LOG_VIEWS.map((value) => (
              <option key={value} value={value}>
                {copy.views[value]}
              </option>
            ))}
          </Select>
          {view === 'audit' ? (
            <>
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
              {staff.length > 0 ? (
                <Select
                  aria-label={copy.filterUser}
                  className={styles.select}
                  value={table.state.values[USER_KEY] ?? ''}
                  onChange={(event) => table.setFilters({ [USER_KEY]: event.target.value || null })}
                >
                  <option value="">{copy.filterUser}</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </Select>
              ) : null}
              <Select
                aria-label={copy.filterAction}
                className={styles.select}
                value={table.state.values[ACTION_KEY] ?? ''}
                onChange={(event) => table.setFilters({ [ACTION_KEY]: event.target.value || null })}
              >
                <option value="">{copy.filterAction}</option>
                {AUDIT_ACTIONS.map((value) => (
                  <option key={value} value={value}>
                    {copy.actions[value]}
                  </option>
                ))}
              </Select>
            </>
          ) : (
            <Select
              aria-label={copy.filterStatus}
              className={styles.select}
              value={table.state.values[STATUS_KEY] ?? ''}
              onChange={(event) => table.setFilters({ [STATUS_KEY]: event.target.value || null })}
            >
              <option value="">{copy.filterStatus}</option>
              {EMAIL_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {copy.status[value]}
                </option>
              ))}
            </Select>
          )}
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
        {isRangeRefused ? (
          <p className={styles.alert} role="alert">
            {copy.rangeRejected}
          </p>
        ) : null}
        {view === 'audit' ? (
          <DataTable
            columns={auditColumns}
            getRowKey={(item) => String(item.id)}
            isError={audit.error !== null && !isRangeRefused}
            isFiltered={isFiltered}
            isLoading={audit.isLoading}
            rows={audit.data?.items ?? []}
            skeletonRows={table.state.pageSize}
            onRetry={audit.reload}
          />
        ) : (
          <DataTable
            columns={emailColumns}
            getRowKey={(item) => String(item.id)}
            isError={emails.error !== null && !isRangeRefused}
            isFiltered={isFiltered}
            isLoading={emails.isLoading}
            rows={emails.data?.items ?? []}
            skeletonRows={table.state.pageSize}
            onRetry={emails.reload}
          />
        )}
        {data && pagination && data.items.length > 0 ? (
          <TablePagination
            buildHref={table.buildHref}
            pagination={pagination}
            rowsOnPage={data.items.length}
            showPageSize={false}
            onPageSizeChange={table.setPageSize}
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
      {viewing ? <AuditDetailsDialog item={viewing} onClose={() => setViewing(null)} /> : null}
      <ConfirmDialog
        confirmLabel={copy.emails.retryConfirm}
        description={copy.emails.retryBody}
        open={retrying !== null}
        title={copy.emails.retryTitle}
        onConfirm={confirmRetry}
        onOpenChange={(open) => {
          if (!open) setRetrying(null);
        }}
      />
    </section>
  );
}

// /admin/audit-log: Audit.View opens both logs (the audit trail and the email log use the same permission).
export function AdminAuditLogPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.auditView}>
      <LogList />
    </RequirePermission>
  );
}
