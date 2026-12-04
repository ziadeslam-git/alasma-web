'use client';

import { useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { deleteAdminEvent, type AdminEvent } from '../api/events-api';
import { useEvents } from '../hooks/use-events';
import { EventForm, TITLE_FIELD_ID } from './event-form';
import { buildEventColumns } from './events-columns';
import styles from './events.module.css';

const copy = messages.admin.eventsPage;

function EventsList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isLoading, reload, table } = useEvents();
  const { show } = useToast();
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<AdminEvent | null>(null);
  const toast = (message: string) =>
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });

  // A new key remounts the form, so it starts from the event it is given (or empty).
  function openForm(event: AdminEvent | null) {
    setEditing(event);
    setFormKey((key) => key + 1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      await deleteAdminEvent(pendingDelete.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    if (editing?.id === pendingDelete.id) openForm(null);
    toast(copy.deleted);
    reload();
  }

  const columns = useMemo(
    () =>
      buildEventColumns({
        onDelete: setPendingDelete,
        onEdit: (event) => {
          setEditing(event);
          setFormKey((key) => key + 1);
        },
      }),
    [],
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
          <DataTable
            columns={columns}
            getRowKey={(event) => String(event.id)}
            isError={error !== null}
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
        <EventForm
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
        title={copy.deleteTitle.replace('{title}', pendingDelete?.title ?? '')}
        tone="danger"
        onConfirm={confirmDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPendingDelete(null);
        }}
      />
    </section>
  );
}

// /admin/events: Content.Manage (the route hides itself when the Marketing.Events flag is off). `subNav` is the content
// sub-navigation, passed in by the route.
export function AdminEventsPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.contentManage}>
      <EventsList subNav={subNav} />
    </RequirePermission>
  );
}
