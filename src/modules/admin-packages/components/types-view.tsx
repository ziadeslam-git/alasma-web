'use client';

import { useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import { deleteType, listTypes, reorderTypes, type ManuscriptType } from '../api/packages-api';
import { useLoad } from '../hooks/use-load';
import { useNotify } from '../hooks/use-notify';
import { shift } from '../lib/reorder';
import styles from './packages.module.css';
import { TypeModal } from './type-modal';

const copy = messages.admin.packagesPage;

type Modal = { editing: ManuscriptType | null } | null;

// The manuscript types: name, availability, order, edit and delete. A type used by package requests cannot be deleted
// (409 manuscript_types_in_use, shown as a toast). The API wants EVERY type id once on a reorder.
export function TypesView({ newRequest }: { newRequest: number }) {
  const [reloadCount, setReloadCount] = useState(0);
  const { data, error, isLoading } = useLoad(listTypes, `t${reloadCount}`);
  const notify = useNotify();
  const [modal, setModal] = useState<Modal>(null);
  const [toDelete, setToDelete] = useState<ManuscriptType | null>(null);
  const [handledRequest, setHandledRequest] = useState(newRequest);

  if (newRequest !== handledRequest) {
    setHandledRequest(newRequest);
    setModal({ editing: null });
  }

  const reload = () => setReloadCount((count) => count + 1);
  const ids = (data ?? []).map((type) => type.id);

  async function move(id: number, step: -1 | 1) {
    try {
      await reorderTypes(shift(ids, id, step));
    } catch (cause) {
      notify.fail(cause);
    }

    reload();
  }

  const columns = useMemo<DataTableColumn<ManuscriptType>[]>(
    () => [
      { cell: (type) => <b>{type.name}</b>, header: copy.types.name, id: 'name', isPrimary: true },
      {
        cell: (type) => (
          <span className={`${styles.chip} ${type.isActive ? styles.chipOk : styles.chipGray}`}>
            {type.isActive ? copy.types.active : copy.types.inactive}
          </span>
        ),
        header: copy.types.status,
        id: 'status',
      },
      {
        cell: (type) => (
          <div className={styles.acts}>
            <button
              aria-label={`${copy.types.earlier}: ${type.name}`}
              className={styles.iconButton}
              disabled={ids[0] === type.id}
              type="button"
              onClick={() => void move(type.id, -1)}
            >
              <Icon name="up" size="sm" />
            </button>
            <button
              aria-label={`${copy.types.later}: ${type.name}`}
              className={styles.iconButton}
              disabled={ids[ids.length - 1] === type.id}
              type="button"
              onClick={() => void move(type.id, 1)}
            >
              <Icon name="down" size="sm" />
            </button>
            <button
              aria-label={`${copy.common.edit}: ${type.name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => setModal({ editing: type })}
            >
              <Icon name="settings" size="sm" />
            </button>
            <button
              aria-label={`${copy.common.delete}: ${type.name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => setToDelete(type)}
            >
              <Icon name="trash" size="sm" />
            </button>
          </div>
        ),
        header: copy.types.actions,
        id: 'actions',
        isActions: true,
      },
    ],
    // `move` and `ids` change with the data; the columns are rebuilt with them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data],
  );

  return (
    <div className={styles.panel}>
      <DataTable
        columns={columns}
        getRowKey={(type) => String(type.id)}
        isError={error !== null}
        isFiltered={false}
        isLoading={isLoading}
        rows={data ?? []}
        skeletonRows={3}
        onRetry={reload}
      />
      {modal ? (
        <TypeModal
          editing={modal.editing}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            reload();
          }}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.deleteConfirm}
        description={copy.types.deleteBody}
        open={toDelete !== null}
        title={copy.types.deleteTitle}
        tone="danger"
        onConfirm={async () => {
          if (toDelete) await notify.guard(() => deleteType(toDelete.id), copy.types.deleted);
          reload();
        }}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
      />
    </div>
  );
}
