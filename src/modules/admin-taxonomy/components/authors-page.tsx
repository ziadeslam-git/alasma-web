'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import {
  DataTable,
  FilterBar,
  TablePagination,
  type FilterDef,
  type TableState,
} from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import {
  deleteAdminAuthor,
  listAdminAuthors,
  type AdminAuthorListItem,
  type AdminAuthorsQuery,
} from '../api/authors-api';
import { useDeleteFlow } from '../hooks/use-delete-flow';
import { useTableList } from '../hooks/use-table-list';
import { authorColumns } from './authors-columns';
import { DeleteConfirm } from './delete-confirm';
import styles from './taxonomy.module.css';
import { TaxonomySubNav } from './taxonomy-sub-nav';

const copy = messages.admin.taxonomy;
const authorsCopy = copy.authors;
const SEARCH_KEY = 'q';
const MAX_SEARCH = 100;

const FILTERS: FilterDef[] = [
  {
    key: SEARCH_KEY,
    label: authorsCopy.searchLabel,
    placeholder: authorsCopy.searchLabel,
    type: 'text',
  },
];

function toQuery(state: TableState): AdminAuthorsQuery {
  const query: AdminAuthorsQuery = { page: state.page, pageSize: state.pageSize };
  const search = state.values[SEARCH_KEY];

  if (search) query.q = search.slice(0, MAX_SEARCH);

  return query;
}

function AuthorsList() {
  const canManage = useCan(ADMIN_PERMISSIONS.authorsManage);
  const list = useTableList(FILTERS, toQuery, listAdminAuthors);
  const { data, error, isFiltered, isLoading, reload, table } = list;
  const flow = useDeleteFlow<AdminAuthorListItem>(deleteAdminAuthor, reload);
  const columns = authorColumns({ canManage, onDelete: flow.ask });

  return (
    <section className={styles.page}>
      <TaxonomySubNav current="authors" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{authorsCopy.title}</h1>
          <p className={styles.subtitle}>{authorsCopy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          {canManage ? (
            <Link className={styles.addButton} href={`${routes.admin}/authors/new`}>
              <Icon name="plus" size="sm" />
              {authorsCopy.add}
            </Link>
          ) : null}
        </div>
      </header>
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
          empty={{ description: authorsCopy.emptyHint, title: authorsCopy.empty }}
          getRowKey={(author) => String(author.id)}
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
    </section>
  );
}

// /admin/authors. The list is requested only after the permission check passes: Authors.Manage.
export function AuthorsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.authorsManage}>
      <AuthorsList />
    </RequirePermission>
  );
}
