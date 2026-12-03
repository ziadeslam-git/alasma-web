'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { PricingSubNav } from '@/modules/admin-pricing';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import {
  FilterBar,
  TablePagination,
  type FilterDef,
  type TableState,
} from '@/shared/ui/admin/data-table';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import {
  BUNDLE_STATUS_FILTERS,
  deleteAdminBundle,
  listAdminBundles,
  type AdminBundle,
  type AdminBundlesQuery,
  type BundleStatusFilter,
} from '../api/bundles-api';
import { useDeleteFlow } from '../hooks/use-delete-flow';
import { useTableList } from '../hooks/use-table-list';
import { formatDayMonth } from '../lib/bundle-form';
import { BundleForm } from './bundle-form';
import styles from './bundles.module.css';

const copy = messages.admin.bundles;
const pricingCopy = messages.admin.pricing;
const tableCopy = messages.admin.table;
const SEARCH_KEY = 'q';
const STATUS_KEY = 'status';
const MAX_SEARCH = 100;
const SKELETON_CARDS = 3;

const FILTERS: FilterDef[] = [
  { key: SEARCH_KEY, label: copy.searchLabel, placeholder: copy.searchLabel, type: 'text' },
  {
    key: STATUS_KEY,
    label: copy.filterStatus,
    options: BUNDLE_STATUS_FILTERS.map((status) => ({
      label: copy.status[status],
      value: status,
    })),
    type: 'status',
  },
];

function isStatusFilter(value: string | undefined): value is BundleStatusFilter {
  return BUNDLE_STATUS_FILTERS.some((status) => status === value);
}

function toQuery(state: TableState): AdminBundlesQuery {
  const query: AdminBundlesQuery = { page: state.page, pageSize: state.pageSize };
  const search = state.values[SEARCH_KEY];
  const status = state.values[STATUS_KEY];

  if (search) query.q = search.slice(0, MAX_SEARCH);
  if (isStatusFilter(status)) query.status = status;

  return query;
}

// The chip comes from the API's own flags: isExpired, then isActive.
function stateOf(bundle: AdminBundle): { className: string | undefined; label: string } {
  if (bundle.isExpired) return { className: styles.chipOut, label: copy.stateExpired };
  if (!bundle.isActive) return { className: styles.chipGray, label: copy.stateInactive };

  return { className: styles.chipOk, label: copy.stateActive };
}

// What the owner typed (the fixed price or the percent). The computed price lives in the edit card (details).
function pricingOf(bundle: AdminBundle): string {
  if (bundle.pricingType === 'FixedPrice') {
    return `${copy.fixedLabel}: ${formatMoney(bundle.fixedPrice ?? 0)}`;
  }

  return `${copy.percentLabel}: ${formatNumber(bundle.discountPercent ?? 0)} %`;
}

type CardProps = { bundle: AdminBundle; onDelete: () => void; onEdit: () => void };

function BundleCard({ bundle, onDelete, onEdit }: CardProps) {
  const state = stateOf(bundle);

  return (
    <li className={styles.bundleCard}>
      {bundle.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" className={styles.bundleImage} src={bundle.imageUrl} />
      ) : null}
      <div className={styles.bundleBody}>
        <h2 className={styles.bundleTitle}>{bundle.title}</h2>
        <span className={`${styles.chip} ${state.className}`}>{state.label}</span>
        <p className={styles.hint}>{pricingOf(bundle)}</p>
        <p className={styles.hint}>
          {copy.books.replace('{count}', formatNumber(bundle.bookCount))}
          {' · '}
          {bundle.endsAt ? copy.ends.replace('{date}', formatDayMonth(bundle.endsAt)) : copy.noEnd}
        </p>
      </div>
      <div className={styles.actionsRow}>
        <button
          aria-label={`${pricingCopy.edit} ${bundle.title}`}
          className={styles.iconButton}
          type="button"
          onClick={onEdit}
        >
          <Icon name="settings" size="sm" />
        </button>
        <button
          aria-label={`${pricingCopy.delete} ${bundle.title}`}
          className={styles.iconButton}
          type="button"
          onClick={onDelete}
        >
          <Icon name="trash" size="sm" />
        </button>
      </div>
    </li>
  );
}

function BundlesList() {
  const { show } = useToast();
  const { data, error, isFiltered, isLoading, reload, table } = useTableList(
    FILTERS,
    toQuery,
    listAdminBundles,
  );
  const [editing, setEditing] = useState<AdminBundle | null>(null);
  const [formKey, setFormKey] = useState(0);
  const flow = useDeleteFlow<AdminBundle>(deleteAdminBundle, reload);

  const startForm = (bundle: AdminBundle | null) => {
    setEditing(bundle);
    setFormKey((key) => key + 1);
  };

  return (
    <section className={styles.page}>
      <PricingSubNav current="bundles" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button className={styles.addButton} type="button" onClick={() => startForm(null)}>
            <Icon name="plus" size="sm" />
            {copy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <FilterBar filters={FILTERS} onChange={table.setFilters} values={table.state.values} />
          {flow.blocked ? (
            <div className={styles.blocked} role="alert">
              <b>{copy.deleteBlockedTitle}</b>
              <span>{flow.blocked}</span>
              <button className={styles.iconButton} type="button" onClick={flow.dismissBlocked}>
                <span aria-hidden="true">×</span>
                <span className={styles.srOnly}>{messages.admin.toastClose}</span>
              </button>
            </div>
          ) : null}
          <ConfirmDialog
            confirmLabel={copy.confirmDelete}
            description={copy.confirmDeleteBody}
            open={flow.target !== null}
            title={copy.confirmDeleteTitle.replace('{title}', flow.target?.title ?? '')}
            tone="danger"
            onConfirm={flow.confirm}
            onOpenChange={(open) => {
              if (!open) flow.cancel();
            }}
          />
          {error ? (
            <EmptyState
              action={
                <button className={styles.softButton} type="button" onClick={reload}>
                  {tableCopy.retry}
                </button>
              }
              description={tableCopy.errorDescription}
              icon="x"
              title={tableCopy.errorTitle}
              variant="error"
            />
          ) : null}
          {isLoading ? (
            <div className={styles.cards} aria-busy="true">
              {Array.from({ length: SKELETON_CARDS }, (_, index) => (
                <Skeleton key={index} shape="block" size="lg" />
              ))}
            </div>
          ) : null}
          {!isLoading && !error && data && data.items.length === 0 ? (
            <EmptyState
              description={isFiltered ? tableCopy.emptyFilteredDescription : copy.emptyDescription}
              icon="search"
              title={isFiltered ? tableCopy.emptyFilteredTitle : copy.empty}
              variant={isFiltered ? 'search' : 'empty'}
            />
          ) : null}
          {data && data.items.length > 0 ? (
            <ul className={styles.cards}>
              {data.items.map((bundle) => (
                <BundleCard
                  key={bundle.id}
                  bundle={bundle}
                  onDelete={() => flow.ask(bundle)}
                  onEdit={() => startForm(bundle)}
                />
              ))}
            </ul>
          ) : null}
          {data && data.items.length > 0 ? (
            <TablePagination
              buildHref={table.buildHref}
              pagination={{
                hasNext: data.hasNextPage ?? false,
                page: data.page,
                pageSize: data.pageSize,
                total: data.totalCount,
              }}
              rowsOnPage={data.items.length}
              showPageSize={false}
              onPageSizeChange={table.setPageSize}
            />
          ) : null}
        </div>
        <BundleForm
          key={`${editing?.id ?? 'new'}-${formKey}`}
          editing={editing ?? undefined}
          onCancel={() => setEditing(null)}
          onChanged={reload}
          onSaved={() => {
            show(pricingCopy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            startForm(null);
            reload();
          }}
        />
      </div>
    </section>
  );
}

// /admin/bundles: Bundles.Manage, even to read. The Catalog.Bundles flag decides only the menu entry (the page of
// the coupons works the same way).
export function BundlesPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.bundlesManage}>
      <BundlesList />
    </RequirePermission>
  );
}
