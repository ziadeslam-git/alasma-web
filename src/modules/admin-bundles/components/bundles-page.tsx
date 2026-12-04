'use client';

import { useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { PricingSubNav } from '@/modules/admin-pricing';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { TablePagination, type TableState } from '@/shared/ui/admin/data-table';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import {
  deleteAdminBundle,
  listAdminBundles,
  type AdminBundle,
  type AdminBundlesQuery,
} from '../api/bundles-api';
import { useDeleteFlow } from '../hooks/use-delete-flow';
import { useTableList } from '../hooks/use-table-list';
import { BundleCard } from './bundle-card';
import { BundleForm } from './bundle-form';
import styles from './bundles.module.css';

const copy = messages.admin.bundles;
const pricingCopy = messages.admin.pricing;
const tableCopy = messages.admin.table;
const PAGE_SIZE = 6;
const SKELETON_CARDS = 3;
const NO_FILTERS: never[] = [];

function toQuery(state: TableState): AdminBundlesQuery {
  return { page: state.page, pageSize: state.pageSize };
}

function BundlesList() {
  const { show } = useToast();
  const { data, error, isLoading, reload, table } = useTableList(
    NO_FILTERS,
    toQuery,
    listAdminBundles,
    PAGE_SIZE,
  );
  const [editing, setEditing] = useState<AdminBundle | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const refresh = () => {
    setReloadKey((key) => key + 1);
    reload();
  };
  const flow = useDeleteFlow<AdminBundle>(deleteAdminBundle, () => {
    show(copy.deleted, { closeLabel: messages.admin.toastClose, kind: 'success' });
    refresh();
  });

  const startForm = (bundle: AdminBundle | null) => {
    setEditing(bundle);
    setFormKey((key) => key + 1);
    formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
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
        <div className={styles.stateBox}>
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
        </div>
      ) : null}
      {isLoading ? (
        <div aria-busy="true" className={styles.thr}>
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <Skeleton key={index} shape="card" />
          ))}
        </div>
      ) : null}
      {!isLoading && !error && data && data.items.length === 0 ? (
        <div className={styles.stateBox}>
          <EmptyState
            description={copy.emptyDescription}
            icon="tag"
            title={copy.empty}
            variant="empty"
          />
        </div>
      ) : null}
      {data && data.items.length > 0 ? (
        <ul aria-label={copy.listLabel} className={styles.thr}>
          {data.items.map((bundle) => (
            <BundleCard
              key={`${bundle.id}-${reloadKey}`}
              bundle={bundle}
              onDelete={() => flow.ask(bundle)}
              onEdit={() => startForm(bundle)}
            />
          ))}
        </ul>
      ) : null}
      {data && (data.totalPages ?? 1) > 1 ? (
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
      <div ref={formRef}>
        <BundleForm
          key={`${editing?.id ?? 'new'}-${formKey}`}
          editing={editing ?? undefined}
          onCancel={() => startForm(null)}
          onSaved={() => {
            show(pricingCopy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            startForm(null);
            refresh();
          }}
        />
      </div>
    </section>
  );
}

// /admin/bundles: Bundles.Manage, even to read. The Catalog.Bundles flag decides only the menu entry.
export function BundlesPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.bundlesManage}>
      <BundlesList />
    </RequirePermission>
  );
}
