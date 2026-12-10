'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { ADMIN_USER_PARAM } from '@/shared/config/routes';
import { downloadBlob, getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { exportUsers, getUserStats, setUserStatus, type UserStats } from '../api/users-api';
import {
  ROLE_KEY,
  SEARCH_KEY,
  STATUS_KEY,
  STATUS_VALUES,
  toExportQuery,
  useUsers,
} from '../hooks/use-users';
import { fallbackExportName } from '../lib/export-name';
import { canMessage, canToggleStatus, ROLE_FILTERS, type Actor } from '../lib/user-rules';
import { MessageDialog } from './message-dialog';
import { StaffModal } from './staff-modal';
import { UserDetailsDrawer } from './user-details-drawer';
import { UsersSubNav } from './users-sub-nav';
import { buildUserColumns } from './users-columns';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
const roles: Record<string, string> = messages.admin.roles;
const SEARCH_DEBOUNCE_MS = 300;
// Answers that mean the call was understood and refused: the dialog closes and a toast says why. Anything else (a
// network or server failure) keeps the dialog open so the owner can try again.
const REFUSED_KINDS = ['forbidden', 'business', 'conflict', 'not_found'];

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

type ToggleTarget = { id: number; isActive: boolean };

function UsersList() {
  const { data, error, isFiltered, isLoading, reload, table } = useUsers();
  const { user: me } = useAuth();
  const canManage = useCan(ADMIN_PERMISSIONS.usersManage);
  const { show } = useToast();
  const [selectedId, setViewId] = useState<number | null>(null);
  // The admin search links here with a customer's id in the URL.
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const searchParams = useSearchParams();
  const linkedId = Number(searchParams.get(ADMIN_USER_PARAM));
  const viewId = selectedId ?? (Number.isInteger(linkedId) && linkedId > 0 ? linkedId : null);
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null);
  const [isStaffOpen, setStaffOpen] = useState(false);
  const [isExportOpen, setExportOpen] = useState(false);
  const [messageTarget, setMessageTarget] = useState<{ id: number; name: string } | null>(null);
  const [detailsReload, setDetailsReload] = useState(0);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const actorId = me?.id ?? 0;

  useEffect(() => {
    let isActive = true;

    getUserStats()
      .then((next) => isActive && setStats(next))
      .catch(() => isActive && setStats(null));

    return () => {
      isActive = false;
    };
    // A status change or a new staff member moves the totals: the list reload key follows `data`.
  }, [data]);
  const actor = useMemo<Actor>(
    () => ({ id: actorId, roles: me?.roles ?? [] }),
    [actorId, me?.roles],
  );
  const columns = useMemo(
    () =>
      buildUserColumns({
        canMessage: (user) => canManage && canMessage(user),
        canToggle: (user) => canManage && canToggleStatus(actor, { id: user.id, role: user.role }),
        onMessage: (user) => setMessageTarget({ id: user.id, name: user.name }),
        onToggle: (user) => setToggleTarget({ id: user.id, isActive: user.isActive }),
        onView: (user) => setViewId(user.id),
      }),
    [actor, canManage],
  );

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => table.setFilters({ [SEARCH_KEY]: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  function closeDetails() {
    setViewId(null);
    if (!searchParams.has(ADMIN_USER_PARAM)) return;

    const next = new URLSearchParams(searchParams.toString());
    next.delete(ADMIN_USER_PARAM);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function refresh() {
    reload();
    setDetailsReload((count) => count + 1);
  }

  async function confirmToggle() {
    if (!toggleTarget) return;

    const willActivate = !toggleTarget.isActive;

    try {
      await setUserStatus(toggleTarget.id, willActivate);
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

    show(willActivate ? copy.enabled : copy.disabled, {
      closeLabel: messages.admin.toastClose,
      kind: 'success',
    });
    refresh();
  }

  // A failure is thrown to the dialog, which keeps itself open and shows the message. The file is read with the Bearer
  // token and saved from a Blob; nothing about it (name, content, address) is logged or stored.
  async function confirmExport() {
    try {
      const file = await exportUsers(toExportQuery(table.state), fallbackExportName());

      downloadBlob(file.blob, file.fileName);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    show(copy.exported, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  const isDisabling = toggleTarget?.isActive === true;

  return (
    <section className={styles.page}>
      <UsersSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          {canManage ? (
            <button className={styles.softButton} type="button" onClick={() => setExportOpen(true)}>
              <Icon name="list" size="sm" />
              {copy.export}
            </button>
          ) : null}
          {canManage ? (
            <button
              className={styles.primaryButton}
              type="button"
              onClick={() => setStaffOpen(true)}
            >
              <Icon name="plus" size="sm" />
              {copy.addStaff}
            </button>
          ) : null}
        </div>
      </header>
      <section aria-label={copy.kpiLabel} className={styles.kpis}>
        <Kpi label={copy.kpis.total} value={stats?.total} />
        <Kpi label={copy.kpis.newThisMonth} value={stats?.newLast30Days} />
        <Kpi label={copy.kpis.subscribed} value={stats?.subscribedCount} />
        <Kpi label={copy.kpis.suspended} value={stats ? stats.total - stats.active : undefined} />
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
            aria-label={copy.filterRole}
            className={styles.select}
            value={table.state.values[ROLE_KEY] ?? ''}
            onChange={(event) => table.setFilters({ [ROLE_KEY]: event.target.value || null })}
          >
            <option value="">{copy.filterRole}</option>
            {ROLE_FILTERS.map((role) => (
              <option key={role} value={role}>
                {roles[role]}
              </option>
            ))}
          </Select>
          <Select
            aria-label={copy.filterStatus}
            className={styles.select}
            value={table.state.values[STATUS_KEY] ?? ''}
            onChange={(event) => table.setFilters({ [STATUS_KEY]: event.target.value || null })}
          >
            <option value="">{copy.filterStatus}</option>
            {STATUS_VALUES.map((value) => (
              <option key={value} value={value}>
                {value === 'true' ? copy.status.active : copy.status.inactive}
              </option>
            ))}
          </Select>
        </div>
        <DataTable
          columns={columns}
          getRowKey={(user) => String(user.id)}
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
        <UserDetailsDrawer
          actor={actor}
          canManage={canManage}
          reloadCount={detailsReload}
          userId={viewId}
          onChanged={refresh}
          onClose={closeDetails}
          onToggle={setToggleTarget}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={isDisabling ? copy.disableConfirm : copy.enableConfirm}
        description={isDisabling ? copy.disableBody : copy.enableBody}
        open={toggleTarget !== null}
        title={isDisabling ? copy.disableTitle : copy.enableTitle}
        tone={isDisabling ? 'danger' : 'normal'}
        onConfirm={confirmToggle}
        onOpenChange={(open) => {
          if (!open) setToggleTarget(null);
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
      {messageTarget ? (
        <MessageDialog
          user={messageTarget}
          onClose={() => setMessageTarget(null)}
          onSent={() => {
            setMessageTarget(null);
            show(copy.message.sent, { closeLabel: messages.admin.toastClose, kind: 'success' });
          }}
        />
      ) : null}
      {isStaffOpen ? (
        <StaffModal
          onClose={() => setStaffOpen(false)}
          onCreated={() => {
            setStaffOpen(false);
            show(copy.staff.created, { closeLabel: messages.admin.toastClose, kind: 'success' });
            reload();
          }}
        />
      ) : null}
    </section>
  );
}

// /admin/users: Users.View. The buttons that change anything need Users.Manage as well.
export function AdminUsersPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.usersView}>
      <UsersList />
    </RequirePermission>
  );
}
