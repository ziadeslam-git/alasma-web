'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatNumber } from '@/shared/lib/format';
import {
  DataTable,
  FilterBar,
  TablePagination,
  type DataTableColumn,
  type FilterDef,
  type TableState,
} from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import {
  deleteAdminPublisher,
  listAdminPublishers,
  type AdminPublisher,
  type AdminPublishersQuery,
} from '../api/publishers-api';
import { useDeleteFlow } from '../hooks/use-delete-flow';
import { useTableList } from '../hooks/use-table-list';
import { DeleteConfirm } from './delete-confirm';
import { PublisherForm } from './publisher-form';
import styles from './taxonomy.module.css';
import { TaxonomySubNav } from './taxonomy-sub-nav';

const copy = messages.admin.taxonomy;
const publishersCopy = copy.publishers;
const SEARCH_KEY = 'q';
const MAX_SEARCH = 100;

const FILTERS: FilterDef[] = [
  {
    key: SEARCH_KEY,
    label: publishersCopy.searchLabel,
    placeholder: publishersCopy.searchLabel,
    type: 'text',
  },
];

function toQuery(state: TableState): AdminPublishersQuery {
  const query: AdminPublishersQuery = { page: state.page, pageSize: state.pageSize };
  const search = state.values[SEARCH_KEY];

  if (search) query.q = search.slice(0, MAX_SEARCH);

  return query;
}

function PublishersList() {
  const { show } = useToast();
  const list = useTableList(FILTERS, toQuery, listAdminPublishers);
  const { data, error, isFiltered, isLoading, reload, table } = list;
  const [editing, setEditing] = useState<AdminPublisher | null>(null);
  const [formKey, setFormKey] = useState(0);
  const flow = useDeleteFlow<AdminPublisher>(deleteAdminPublisher, reload);

  const columns: DataTableColumn<AdminPublisher>[] = [
    {
      cell: (publisher) => (
        <div className={styles.cellBook}>
          <div>
            <b>{publisher.name}</b>
            <small>{publisher.shortDescription ?? ''}</small>
          </div>
        </div>
      ),
      header: publishersCopy.columns.publisher,
      id: 'publisher',
      isPrimary: true,
    },
    {
      cell: (publisher) => formatNumber(publisher.booksCount),
      header: publishersCopy.columns.books,
      id: 'books',
    },
    {
      cell: (publisher) => (
        <span className={`${styles.chip} ${publisher.isOwn ? styles.chipOk : styles.chipGray}`}>
          {publisher.isOwn ? publishersCopy.own : publishersCopy.other}
        </span>
      ),
      header: publishersCopy.columns.own,
      id: 'own',
    },
    {
      cell: (publisher) => (
        <div className={styles.actionsRow}>
          <button
            aria-label={`${copy.edit} ${publisher.name}`}
            className={styles.iconButton}
            onClick={() => setEditing(publisher)}
            type="button"
          >
            <Icon name="settings" size="sm" />
          </button>
          <button
            aria-label={`${copy.delete} ${publisher.name}`}
            className={styles.iconButton}
            onClick={() => flow.ask(publisher)}
            type="button"
          >
            <Icon name="trash" size="sm" />
          </button>
        </div>
      ),
      header: publishersCopy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];

  return (
    <section className={styles.page}>
      <TaxonomySubNav current="publishers" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{publishersCopy.title}</h1>
          <p className={styles.subtitle}>{publishersCopy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button
            className={styles.addButton}
            onClick={() => {
              setEditing(null);
              setFormKey((key) => key + 1);
            }}
            type="button"
          >
            <Icon name="plus" size="sm" />
            {publishersCopy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <FilterBar filters={FILTERS} onChange={table.setFilters} values={table.state.values} />
          <DeleteConfirm
            blocked={flow.blocked}
            name={flow.target?.name ?? null}
            onCancel={flow.cancel}
            onConfirm={flow.confirm}
            onDismissBlocked={flow.dismissBlocked}
          />
          <DataTable
            columns={columns}
            empty={{ description: publishersCopy.emptyHint, title: publishersCopy.empty }}
            getRowKey={(publisher) => String(publisher.id)}
            isError={error !== null}
            isFiltered={isFiltered}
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
        <PublisherForm
          key={`${editing?.id ?? 'new'}-${formKey}`}
          editing={editing ?? undefined}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            setEditing(null);
            setFormKey((key) => key + 1);
            reload();
          }}
        />
      </div>
    </section>
  );
}

// /admin/publishers: Publishers.Manage.
export function PublishersPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.publishersManage}>
      <PublishersList />
    </RequirePermission>
  );
}
