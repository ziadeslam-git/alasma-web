'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS, ROLES } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { Input, Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  ROLE_KEY,
  SEARCH_KEY,
  STATUS_KEY,
  STATUS_VALUES,
  TEAM_SCOPE,
  useUsers,
} from '../hooks/use-users';
import { canRemoveAdmin, canToggleStatus, TEAM_ROLES, type Actor } from '../lib/user-rules';
import { RemoveAdminDialog, type RemoveTarget } from './remove-admin-dialog';
import { StaffModal } from './staff-modal';
import { StatusToggleDialog, type ToggleTarget } from './status-toggle-dialog';
import { buildTeamColumns } from './team-columns';
import { UserDetailsDrawer } from './user-details-drawer';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
const team = messages.admin.teamPage;
const roles: Record<string, string> = messages.admin.roles;
const SEARCH_DEBOUNCE_MS = 300;

// The two tabs of the team: the admins (this page) and the staff of the external publishers, which has no backend yet
// and stays inert with the soon hint (never a link to a page that does not exist).
function TeamTabs() {
  return (
    <nav aria-label={team.tabsLabel} className={styles.subNav}>
      <Link aria-current="page" className={styles.subLink} href={`${routes.admin}/team`}>
        {team.tabs.admins}
      </Link>
      <span
        aria-disabled="true"
        className={`${styles.subLink} ${styles.subSoon}`}
        title={team.soon}
      >
        {team.tabs.publishers}
        <span className={styles.srOnly}>{` (${team.soon})`}</span>
      </span>
    </nav>
  );
}

function TeamList() {
  const { data, error, isFiltered, isLoading, reload, table } = useUsers(TEAM_SCOPE);
  const { user: me } = useAuth();
  const canManage = useCan(ADMIN_PERMISSIONS.usersManage);
  const canSeeRoles = useCan(ADMIN_PERMISSIONS.rolesManage);
  const { show } = useToast();
  const [viewId, setViewId] = useState<number | null>(null);
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null);
  const [removeTarget, setRemoveTarget] = useState<RemoveTarget | null>(null);
  const [isAddOpen, setAddOpen] = useState(false);
  const [detailsReload, setDetailsReload] = useState(0);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actorId = me?.id ?? 0;
  const actor = useMemo<Actor>(
    () => ({ id: actorId, roles: me?.roles ?? [] }),
    [actorId, me?.roles],
  );
  const columns = useMemo(
    () =>
      buildTeamColumns({
        canOpenPermissions: (user) => canSeeRoles && user.role === ROLES.admin,
        canRemove: (user) => canManage && canRemoveAdmin(actor, { id: user.id, role: user.role }),
        canToggle: (user) => canManage && canToggleStatus(actor, { id: user.id, role: user.role }),
        onRemove: (user) => setRemoveTarget({ id: user.id, name: user.name }),
        onToggle: (user) => setToggleTarget({ id: user.id, isActive: user.isActive }),
        onView: (user) => setViewId(user.id),
      }),
    [actor, canManage, canSeeRoles],
  );
  const role = table.state.values[ROLE_KEY];
  const shownRole = TEAM_ROLES.find((value) => value === role) ?? ROLES.admin;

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

  return (
    <section className={styles.page}>
      <TeamTabs />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{team.title}</h1>
          <p className={styles.subtitle}>{team.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          {canSeeRoles ? (
            <Link className={styles.softButton} href={`${routes.admin}/permissions`}>
              <Icon name="lock" size="sm" />
              {team.permissionsLink}
            </Link>
          ) : null}
          {canManage ? (
            <button className={styles.primaryButton} type="button" onClick={() => setAddOpen(true)}>
              <Icon name="plus" size="sm" />
              {team.addAdmin}
            </button>
          ) : null}
        </div>
      </header>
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
            value={shownRole}
            onChange={(event) =>
              table.setFilters({
                [ROLE_KEY]: event.target.value === ROLES.admin ? null : event.target.value,
              })
            }
          >
            {TEAM_ROLES.map((value) => (
              <option key={value} value={value}>
                {roles[value]}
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
          onClose={() => setViewId(null)}
          onToggle={setToggleTarget}
        />
      ) : null}
      <StatusToggleDialog
        target={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onDone={refresh}
      />
      <RemoveAdminDialog
        target={removeTarget}
        onClose={() => setRemoveTarget(null)}
        onDone={refresh}
      />
      {isAddOpen ? (
        <StaffModal
          onClose={() => setAddOpen(false)}
          onCreated={() => {
            setAddOpen(false);
            show(copy.staff.created, { closeLabel: messages.admin.toastClose, kind: 'success' });
            reload();
          }}
        />
      ) : null}
    </section>
  );
}

// /admin/team: Users.View. The buttons that change anything need Users.Manage as well; the permissions link needs
// Roles.Manage.
export function AdminTeamPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.usersView}>
      <TeamList />
    </RequirePermission>
  );
}
