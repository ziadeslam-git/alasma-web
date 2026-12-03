'use client';

import messages from '@/i18n/messages/ar.json';
import {
  DataTable,
  FilterBar,
  TablePagination,
  useTableUrlState,
  type DataTableColumn,
  type FilterDef,
} from '@/shared/ui/admin/data-table';
import { formatDateTime } from '@/shared/lib/format';

import type { PermissionChange } from '../api/permissions-api';
import { useHistory } from '../hooks/use-history';
import { CHANGE_FILTER_KEY, filterHistory } from '../lib/access';
import styles from './permissions.module.css';

const copy = messages.admin.permissionsPage.history;
const changeLabels: Record<string, string> = copy.change;
const HISTORY_PAGE_SIZE = 10;

const FILTERS: readonly FilterDef[] = [
  {
    key: CHANGE_FILTER_KEY,
    label: copy.filterChange,
    options: [
      { label: copy.change.Granted, value: 'Granted' },
      { label: copy.change.Revoked, value: 'Revoked' },
    ],
    type: 'select',
  },
];

export type HistoryPanelProps = {
  // permission key -> Arabic name, from the catalog
  names: ReadonlyMap<string, string>;
  // bumped by the page after every saved change, so the new line appears
  reloadKey: number;
};

// GET .../permissions/history. The page and the type filter live in the URL; the endpoint pages by itself and has no
// filter, so the type filter works on the page that is on screen (said under the filter).
export function HistoryPanel({ names, reloadKey }: HistoryPanelProps) {
  const table = useTableUrlState(FILTERS, HISTORY_PAGE_SIZE);
  const history = useHistory(table.state.page, table.state.pageSize, reloadKey);
  const rows = filterHistory(history.data?.items ?? [], table.state.values[CHANGE_FILTER_KEY]);

  const columns: DataTableColumn<PermissionChange>[] = [
    {
      cell: (row) => formatDateTime(row.changedAt),
      header: copy.columns.when,
      id: 'when',
    },
    {
      cell: (row) => row.changedByName ?? copy.system,
      header: copy.columns.who,
      id: 'who',
      priority: 'low',
    },
    {
      cell: (row) => (
        <span>
          <b className={styles.permName}>{names.get(row.permission) ?? row.permission}</b>
          <small className={styles.code} dir="ltr">
            {row.permission}
          </small>
        </span>
      ),
      header: copy.columns.permission,
      id: 'permission',
    },
    {
      cell: (row) => (
        <span
          className={`${styles.chip} ${row.change === 'Granted' ? styles.chipOn : styles.chipOff}`}
        >
          {changeLabels[row.change] ?? row.change}
        </span>
      ),
      header: copy.columns.change,
      id: 'change',
    },
  ];

  return (
    <section aria-label={copy.title} className={styles.panel}>
      <h2 className={styles.panelTitle}>{copy.title}</h2>
      <FilterBar filters={FILTERS} onChange={table.setFilters} values={table.state.values} />
      <p className={styles.hint}>{copy.filterNote}</p>
      <DataTable
        columns={columns}
        getRowKey={(row) => String(row.id)}
        isError={history.error !== null}
        isFiltered={table.isFiltered}
        isLoading={history.isLoading}
        onRetry={history.retry}
        rows={rows}
        skeletonRows={HISTORY_PAGE_SIZE}
      />
      {history.data && history.data.items.length > 0 ? (
        <TablePagination
          buildHref={table.buildHref}
          onPageSizeChange={table.setPageSize}
          pagination={{
            hasNext: history.data.hasNextPage ?? false,
            page: history.data.page,
            pageSize: history.data.pageSize,
            total: history.data.totalCount,
          }}
          rowsOnPage={history.data.items.length}
          showPageSize={false}
        />
      ) : null}
    </section>
  );
}
