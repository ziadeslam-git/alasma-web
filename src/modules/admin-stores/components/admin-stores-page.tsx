'use client';

import { useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { deleteAdminStore, type AdminStore } from '../api/stores-admin-api';
import { useStores } from '../hooks/use-stores';
import { StoreForm, STORE_NAME_FIELD_ID } from './store-form';
import { buildStoreColumns } from './stores-columns';
import styles from './stores.module.css';

const copy = messages.admin.storesPage;

function StoresList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isLoading, reload } = useStores();
  const { show } = useToast();
  const [editing, setEditing] = useState<AdminStore | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<AdminStore | null>(null);
  const toast = (message: string) =>
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });

  // A new key remounts the form, so it starts from the point it is given (or empty).
  function openForm(store: AdminStore | null) {
    setEditing(store);
    setFormKey((key) => key + 1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      await deleteAdminStore(pendingDelete.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    if (editing?.id === pendingDelete.id) openForm(null);
    toast(copy.deleted);
    reload();
  }

  const columns = buildStoreColumns({ onDelete: setPendingDelete, onEdit: openForm });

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
              document.getElementById(STORE_NAME_FIELD_ID)?.focus();
            }}
          >
            <Icon name="plus" size="sm" />
            {copy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <DataTable
            columns={columns}
            getRowKey={(store) => String(store.id)}
            isError={error !== null}
            isLoading={isLoading}
            onRetry={reload}
            rows={data ?? []}
            skeletonRows={3}
          />
        </div>
        <StoreForm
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
        title={copy.deleteTitle.replace('{name}', pendingDelete?.name ?? '')}
        tone="danger"
        onConfirm={confirmDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPendingDelete(null);
        }}
      />
    </section>
  );
}

// /admin/stores: Content.Manage. `subNav` is the content sub-navigation, passed in by the route.
export function AdminStoresPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.contentManage}>
      <StoresList subNav={subNav} />
    </RequirePermission>
  );
}
