'use client';

import messages from '@/i18n/messages/ar.json';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminStore } from '../api/stores-admin-api';
import styles from './stores.module.css';

const copy = messages.admin.storesPage;

export type StoreHandlers = {
  onDelete: (store: AdminStore) => void;
  onEdit: (store: AdminStore) => void;
};

// The columns of design/AdmStores.dc.html: name, city, address, status, actions.
export function buildStoreColumns(handlers: StoreHandlers): DataTableColumn<AdminStore>[] {
  return [
    {
      cell: (store) => <b className={styles.nameCell}>{store.name}</b>,
      header: copy.columns.name,
      id: 'name',
    },
    { cell: (store) => store.city, header: copy.columns.city, id: 'city' },
    { cell: (store) => store.address, header: copy.columns.address, id: 'address' },
    {
      cell: (store) => (
        <span className={`${styles.chip} ${store.isVisible ? styles.chipOk : styles.chipGray}`}>
          {store.isVisible ? copy.visible : copy.hidden}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (store) => (
        <>
          <button
            aria-label={`${copy.edit}: ${store.name}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onEdit(store)}
          >
            <Icon name="settings" size="sm" />
          </button>
          <button
            aria-label={`${copy.delete}: ${store.name}`}
            className={styles.iconButton}
            type="button"
            onClick={() => handlers.onDelete(store)}
          >
            <Icon name="trash" size="sm" />
          </button>
        </>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
