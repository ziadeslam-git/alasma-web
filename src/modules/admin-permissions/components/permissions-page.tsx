'use client';

import { useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import {
  resetPermissions,
  setFeature,
  setPermission,
  type FeatureSwitch,
  type RolePermission,
} from '../api/permissions-api';
import { useAccess } from '../hooks/use-access';
import { buildGroups, fillTemplate, type PermissionRow } from '../lib/access';
import { FeatureSwitches } from './feature-switches';
import { HistoryPanel } from './history-panel';
import styles from './permissions.module.css';
import { PermissionTable } from './permission-table';
import { PermissionsSubNav } from './permissions-sub-nav';

const copy = messages.admin.permissionsPage;
const SKELETON_ROWS = 4;
// 403 roles_role_not_manageable and 404 roles_role_unknown: retrying cannot help, the message is the answer.
const ROLE_ERROR_PREFIX = 'roles_role_';

type Pending = ReadonlySet<string>;
type Confirm = { row: PermissionRow };

function withKey(set: Pending, key: string): Pending {
  return new Set([...set, key]);
}

function withoutKey(set: Pending, key: string): Pending {
  return new Set([...set].filter((entry) => entry !== key));
}

function replacePermission(list: RolePermission[], saved: RolePermission): RolePermission[] {
  const isKnown = list.some((item) => item.key === saved.key);

  return isKnown ? list.map((item) => (item.key === saved.key ? saved : item)) : [...list, saved];
}

function PermissionsBody() {
  const { show } = useToast();
  const state = useAccess();
  const { access, refresh, setAccess } = state;
  const [optimistic, setOptimistic] = useState<Record<string, boolean>>({});
  const [pendingPermissions, setPendingPermissions] = useState<Pending>(new Set());
  const [pendingFeatures, setPendingFeatures] = useState<Pending>(new Set());
  const [reloadKey, setReloadKey] = useState(0);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [isResetOpen, setResetOpen] = useState(false);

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
  const names = useMemo(
    () => new Map((access?.catalog ?? []).map((item) => [item.key, item.nameAr])),
    [access],
  );

  const toast = (text: string, kind: 'error' | 'success') =>
    show(text, { closeLabel: messages.admin.toastClose, kind });
  const toastError = (cause: unknown) =>
    toast(getAdminErrorMessage(mapApiError(cause).messageKey), 'error');

  // Something changed on the server: the features, the permissions and the history are read again (nothing blanks).
  const afterSave = () => {
    refresh();
    setReloadKey((count) => count + 1);
  };

  // Optimistic: the switch moves at once. A failure puts it back (the server value shows again) and says why.
  async function savePermission(row: PermissionRow, enabled: boolean) {
    const key = row.catalog.key;

    if (pendingPermissions.has(key) || row.enabled === enabled) return;

    setPendingPermissions((current) => withKey(current, key));
    setOptimistic((current) => ({ ...current, [key]: enabled }));

    try {
      const saved = await setPermission(key, enabled);

      setAccess((current) =>
        current
          ? { ...current, permissions: replacePermission(current.permissions, saved) }
          : current,
      );
      toast(copy.saved, 'success');
      afterSave();
    } catch (cause) {
      toastError(cause);
    } finally {
      setOptimistic((current) =>
        Object.fromEntries(Object.entries(current).filter(([name]) => name !== key)),
      );
      setPendingPermissions((current) => withoutKey(current, key));
    }
  }

  async function saveFeature(feature: FeatureSwitch, enabled: boolean) {
    if (pendingFeatures.has(feature.key)) return;

    setPendingFeatures((current) => withKey(current, feature.key));

    try {
      const saved = await setFeature(feature.key, enabled);

      setAccess((current) =>
        current
          ? {
              ...current,
              features: current.features.map((item) => (item.key === saved.key ? saved : item)),
            }
          : current,
      );
      toast(copy.saved, 'success');
      afterSave();
    } catch (cause) {
      toastError(cause);
    } finally {
      setPendingFeatures((current) => withoutKey(current, feature.key));
    }
  }

  // Turning ON something sensitive asks first; turning OFF never does.
  function toggleRow(row: PermissionRow, enabled: boolean) {
    if (enabled && row.catalog.isSensitive) setConfirm({ row });
    else void savePermission(row, enabled);
  }

  // The API switches ON only the basic permissions of a feature (the sensitive ones stay off until the owner grants
  // each one), so a feature switch never needs the sensitive confirmation. Switching OFF takes all of them away.
  function toggleFeature(feature: FeatureSwitch, enabled: boolean) {
    void saveFeature(feature, enabled);
  }

  async function confirmed() {
    if (confirm) await savePermission(confirm.row, true);
  }

  async function reset() {
    try {
      const permissions = await resetPermissions();

      setAccess((current) => (current ? { ...current, permissions } : current));
      toast(copy.reset.done, 'success');
      afterSave();
    } catch (cause) {
      toastError(cause);

      throw cause;
    }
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
    const error = state.error;
    const isRoleError = error?.code?.startsWith(ROLE_ERROR_PREFIX) ?? false;

    return (
      <section className={styles.page}>
        <EmptyState
          action={
            isRoleError ? undefined : (
              <Button onClick={state.retry} variant="outline">
                {messages.admin.table.retry}
              </Button>
            )
          }
          description={getAdminErrorMessage(error?.messageKey ?? '')}
          icon="x"
          title={copy.loadFailed}
          variant="error"
        />
      </section>
    );
  }

  const confirmName = confirm?.row.catalog.nameAr ?? '';

  return (
    <section className={styles.page}>
      <PermissionsSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <Button onClick={() => setResetOpen(true)} variant="outline">
          {copy.reset.button}
        </Button>
      </header>

      <div className={styles.infon} role="note">
        <span>{copy.roleNote}</span>
        <span>{copy.devNote}</span>
      </div>

      <section aria-label={copy.features.title} className={styles.panel}>
        <h2 className={styles.panelTitle}>{copy.features.title}</h2>
        <p className={styles.hint}>{copy.features.description}</p>
        <FeatureSwitches
          features={access.features}
          onToggle={toggleFeature}
          pending={pendingFeatures}
        />
      </section>

      <section aria-label={copy.permissions.title} className={styles.panel}>
        <h2 className={styles.panelTitle}>{copy.permissions.title}</h2>
        <PermissionTable groups={groups} onToggle={toggleRow} pending={pendingPermissions} />
      </section>

      <HistoryPanel names={names} reloadKey={reloadKey} />

      <ConfirmDialog
        confirmLabel={copy.sensitiveConfirm.confirm}
        description={fillTemplate(copy.sensitiveConfirm.description, { name: confirmName })}
        onConfirm={confirmed}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        open={confirm !== null}
        title={copy.sensitiveConfirm.title}
      />
      <ConfirmDialog
        confirmLabel={copy.reset.confirm}
        description={copy.reset.description}
        onConfirm={reset}
        onOpenChange={setResetOpen}
        open={isResetOpen}
        title={copy.reset.title}
        tone="danger"
      />
    </section>
  );
}

// /admin/permissions: Roles.Manage (the owner). The role is always Admin; the change applies to every Admin.
export function AdminPermissionsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.rolesManage}>
      <PermissionsBody />
    </RequirePermission>
  );
}
