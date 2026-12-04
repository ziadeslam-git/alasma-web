'use client';

import { useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { deleteAdminBanner, reorderAdminBanners, type AdminBanner } from '../api/banners-api';
import { useBanners } from '../hooks/use-banners';
import { moveBannerId, moveBannerTo } from '../lib/banner-form';
import { BannerForm, TITLE_FIELD_ID } from './banner-form';
import { buildBannerColumns } from './banners-columns';
import styles from './banners.module.css';

const copy = messages.admin.bannersPage;

function BannersList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isLoading, reload } = useBanners();
  const { show } = useToast();
  const [editing, setEditing] = useState<AdminBanner | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<AdminBanner | null>(null);
  const [isMoving, setMoving] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);
  const toast = (message: string) =>
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });

  const [dragId, setDragId] = useState<number | null>(null);
  const ids = useMemo(() => (data ?? []).map((banner) => banner.id), [data]);

  // A new key remounts the form, so it starts from the banner it is given (or empty).
  function openForm(banner: AdminBanner | null) {
    setEditing(banner);
    setFormKey((key) => key + 1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      await deleteAdminBanner(pendingDelete.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    if (editing?.id === pendingDelete.id) openForm(null);
    toast(copy.deleted);
    reload();
  }

  // The reorder call needs every banner of the placement, so the whole new order goes in one request.
  async function applyOrder(next: number[]) {
    if (next === ids) return;

    setMoving(true);
    setMoveError(null);

    try {
      await reorderAdminBanners(next);
      toast(copy.moved);
      reload();
    } catch (cause) {
      setMoveError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setMoving(false);
    }
  }

  const move = (banner: AdminBanner, step: -1 | 1) =>
    applyOrder(moveBannerId(ids, banner.id, step));

  function dropOn(target: AdminBanner) {
    const dragged = dragId;

    setDragId(null);
    if (dragged !== null) void applyOrder(moveBannerTo(ids, dragged, target.id));
  }

  const columns = buildBannerColumns(
    {
      isBusy: isMoving,
      onDelete: setPendingDelete,
      onDragStart: (banner) => setDragId(banner.id),
      onDropOn: dropOn,
      onEdit: (banner) => openForm(banner),
      onMove: (banner, step) => void move(banner, step),
    },
    ids,
  );

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button
            className={styles.addButton}
            type="button"
            onClick={() => {
              openForm(null);
              document.getElementById(TITLE_FIELD_ID)?.focus();
            }}
          >
            <Icon name="plus" size="sm" />
            {copy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          {moveError ? (
            <p className={styles.error} role="alert">
              {moveError}
            </p>
          ) : null}
          <DataTable
            columns={columns}
            getRowKey={(banner) => String(banner.id)}
            isError={error !== null}
            isLoading={isLoading}
            onRetry={reload}
            rows={data ?? []}
            skeletonRows={3}
          />
        </div>
        <BannerForm
          key={formKey}
          editing={editing}
          onCancelEdit={() => openForm(null)}
          onSaved={(kind) => {
            toast(kind === 'created' ? copy.created : copy.updated);
            openForm(null);
            reload();
          }}
        />
      </div>
      <ConfirmDialog
        confirmLabel={copy.deleteConfirm}
        description={copy.deleteBody}
        open={pendingDelete !== null}
        title={copy.deleteTitle.replace('{title}', pendingDelete?.title || copy.untitled)}
        tone="danger"
        onConfirm={confirmDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPendingDelete(null);
        }}
      />
    </section>
  );
}

// /admin/banners: Content.Manage (the route hides itself when the Marketing.Banners flag is off). `subNav` is the
// content sub-navigation, passed in by the route.
export function AdminBannersPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.contentManage}>
      <BannersList subNav={subNav} />
    </RequirePermission>
  );
}
