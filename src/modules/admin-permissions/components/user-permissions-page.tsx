'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { AuditHistory } from '@/modules/admin-audit-log';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import { setUserPermission, type UserPermission } from '../api/permissions-api';
import { useUserAccess } from '../hooks/use-user-access';
import { buildGroups, fillTemplate, type PermissionRow } from '../lib/access';
import styles from './permissions.module.css';
import { PermissionTable } from './permission-table';

const copy = messages.admin.permissionsPage;
const user = copy.user;
const SKELETON_ROWS = 4;
// The audited type name of a per-account override, and the id text the audit search looks for.
const OVERRIDE_ENTITY = 'UserPermissionOverride';

type Pending = ReadonlySet<string>;

function withKey(set: Pending, key: string): Pending {
  return new Set([...set, key]);
}

function withoutKey(set: Pending, key: string): Pending {
  return new Set([...set].filter((entry) => entry !== key));
}

function replacePermission(list: UserPermission[], saved: UserPermission): UserPermission[] {
  const isKnown = list.some((item) => item.key === saved.key);

  return isKnown ? list.map((item) => (item.key === saved.key ? saved : item)) : [...list, saved];
}

function BackLink() {
  return (
    <Link className={styles.backLink} href={`${routes.admin}/team`}>
      {user.back}
    </Link>
  );
}

function UserPermissionsBody({ userId }: { userId: number }) {
  const { show } = useToast();
  const state = useUserAccess(userId);
  const { access, setAccess } = state;
  const canSeeHistory = useCan(ADMIN_PERMISSIONS.auditView);
  const [optimistic, setOptimistic] = useState<Record<string, boolean>>({});
  const [pending, setPending] = useState<Pending>(new Set());
  const [reloadKey, setReloadKey] = useState(0);
  const [confirm, setConfirm] = useState<PermissionRow | null>(null);

  const groups = useMemo(
    () =>
      access
        ? buildGroups(
            access.catalog,
            access.permissions,
            optimistic,
            copy.permissions.groupFallback,
          )
        : [],
    [access, optimistic],
  );
  const saved = useMemo(
    () => new Map((access?.permissions ?? []).map((item) => [item.key, item])),
    [access],
  );

  const toast = (text: string, kind: 'error' | 'success') =>
    show(text, { closeLabel: messages.admin.toastClose, kind });

  // Optimistic: the switch moves at once. A failure puts it back (the server value shows again) and says why.
  async function save(key: string, enabled: boolean) {
    if (pending.has(key)) return;

    setPending((current) => withKey(current, key));
    setOptimistic((current) => ({ ...current, [key]: enabled }));

    try {
      const next = await setUserPermission(userId, key, enabled);

      setAccess((current) =>
        current
          ? { ...current, permissions: replacePermission(current.permissions, next) }
          : current,
      );
      toast(copy.saved, 'success');
      setReloadKey((count) => count + 1);
    } catch (cause) {
      toast(getAdminErrorMessage(mapApiError(cause).messageKey), 'error');
    } finally {
      setOptimistic((current) =>
        Object.fromEntries(Object.entries(current).filter(([name]) => name !== key)),
      );
      setPending((current) => withoutKey(current, key));
    }
  }

  // Turning ON something sensitive asks first; turning OFF never does.
  function toggleRow(row: PermissionRow, enabled: boolean) {
    if (row.enabled === enabled) return;

    if (enabled && row.catalog.isSensitive) setConfirm(row);
    else void save(row.catalog.key, enabled);
  }

  function renderSource(row: PermissionRow) {
    const item = saved.get(row.catalog.key);

    if (!item) return null;

    const label =
      item.override === null
        ? user.source.role
        : item.override
          ? user.source.granted
          : user.source.removed;
    const tone =
      item.override === null
        ? styles.chipOff
        : item.override
          ? styles.chipOn
          : styles.chipSensitive;

    return (
      <div className={styles.source}>
        <span className={`${styles.chip} ${tone}`}>{label}</span>
        {item.override === null ? null : (
          <button
            aria-label={fillTemplate(user.resetLabel, { name: row.catalog.nameAr })}
            className={styles.resetLink}
            disabled={pending.has(row.catalog.key)}
            type="button"
            onClick={() => void save(row.catalog.key, item.fromRole)}
          >
            {user.reset}
          </button>
        )}
      </div>
    );
  }

  if (state.isLoading) {
    return (
      <section className={styles.page}>
        <div aria-busy="true" aria-label={copy.loadingLabel} role="status">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} size="lg" />
          ))}
        </div>
      </section>
    );
  }

  if (state.error || !access) {
    const kind = state.error?.kind;
    // A refusal (not an Admin account, no such account) is the answer: retrying cannot change it.
    const isFinal = kind === 'forbidden' || kind === 'not_found' || kind === 'business';

    return (
      <section className={styles.page}>
        <BackLink />
        <EmptyState
          action={
            isFinal ? undefined : (
              <Button onClick={state.retry} variant="outline">
                {messages.admin.table.retry}
              </Button>
            )
          }
          description={getAdminErrorMessage(state.error?.messageKey ?? '')}
          icon="x"
          title={copy.loadFailed}
          variant="error"
        />
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <BackLink />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{fillTemplate(user.title, { name: access.name })}</h1>
          <p className={styles.subtitle} dir="auto">
            {access.email}
          </p>
        </div>
      </header>

      <div className={styles.infon} role="note">
        <span>{user.note}</span>
        <span>{copy.devNote}</span>
      </div>

      <section aria-label={copy.permissions.title} className={styles.panel}>
        <h2 className={styles.panelTitle}>{copy.permissions.title}</h2>
        <PermissionTable
          groups={groups}
          pending={pending}
          renderSource={renderSource}
          onToggle={toggleRow}
        />
      </section>

      {canSeeHistory ? (
        <section aria-label={user.historyTitle} className={styles.panel}>
          <h2 className={styles.panelTitle}>{user.historyTitle}</h2>
          <p className={styles.hint}>{user.historyNote}</p>
          <AuditHistory entity={OVERRIDE_ENTITY} q={String(userId)} reloadKey={reloadKey} />
        </section>
      ) : null}

      <ConfirmDialog
        confirmLabel={copy.sensitiveConfirm.confirm}
        description={fillTemplate(user.sensitiveDescription, {
          name: confirm?.catalog.nameAr ?? '',
        })}
        open={confirm !== null}
        title={copy.sensitiveConfirm.title}
        onConfirm={async () => {
          if (confirm) await save(confirm.catalog.key, true);
        }}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
      />
    </section>
  );
}

// /admin/team/{id}: Roles.Manage (the owner). One Admin account's permissions on top of the role's; the id comes from
// the route and is checked here before any request (a bad one is the same "not found" screen as an unknown account).
export function AdminUserPermissionsPage({ id }: { id: string }) {
  const userId = /^[1-9]\d{0,9}$/.test(id) ? Number(id) : null;

  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.rolesManage}>
      {userId === null ? (
        <section className={styles.page}>
          <BackLink />
          <EmptyState
            description={getAdminErrorMessage('apiErrors.adminCodes.users_not_found')}
            icon="x"
            title={copy.loadFailed}
            variant="error"
          />
        </section>
      ) : (
        <UserPermissionsBody userId={userId} />
      )}
    </RequirePermission>
  );
}
