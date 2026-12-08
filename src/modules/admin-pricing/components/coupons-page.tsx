'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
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
  COUPON_STATUS_FILTERS,
  deleteAdminCoupon,
  listAdminCoupons,
  type AdminCoupon,
  type AdminCouponsQuery,
  type CouponStatusFilter,
} from '../api/coupons-api';
import { useDeleteFlow } from '../hooks/use-delete-flow';
import { useTableList } from '../hooks/use-table-list';
import { formatDayMonth } from '../lib/coupon-form';
import { CouponForm } from './coupon-form';
import { CouponUsages } from './coupon-usages';
import styles from './pricing.module.css';
import { PricingSubNav } from './pricing-sub-nav';

const copy = messages.admin.pricing;
const couponsCopy = copy.coupons;
const SEARCH_KEY = 'q';
const STATUS_KEY = 'status';
const MAX_SEARCH = 100;

const FILTERS: FilterDef[] = [
  {
    key: SEARCH_KEY,
    label: couponsCopy.searchLabel,
    placeholder: couponsCopy.searchLabel,
    type: 'text',
  },
  {
    key: STATUS_KEY,
    label: couponsCopy.filterStatus,
    // The exact enum names of the contract (Active, Inactive, Expired): the API is case-sensitive.
    options: COUPON_STATUS_FILTERS.map((status) => ({
      label: couponsCopy.status[status],
      value: status,
    })),
    type: 'status',
  },
];

function isStatusFilter(value: string | undefined): value is CouponStatusFilter {
  return COUPON_STATUS_FILTERS.some((status) => status === value);
}

function toQuery(state: TableState): AdminCouponsQuery {
  const query: AdminCouponsQuery = { page: state.page, pageSize: state.pageSize };
  const search = state.values[SEARCH_KEY];
  const status = state.values[STATUS_KEY];

  if (search) query.q = search.slice(0, MAX_SEARCH);
  if (isStatusFilter(status)) query.status = status;

  return query;
}

type CouponState = { className: string | undefined; label: string };

// The chip comes from the API's own flags: isExpired, isActive, and the uses against the total.
function stateOf(coupon: AdminCoupon): CouponState {
  if (coupon.isExpired) return { className: styles.chipOut, label: couponsCopy.stateExpired };

  if (
    coupon.maxUsesTotal !== null &&
    coupon.maxUsesTotal !== undefined &&
    coupon.usedCount >= coupon.maxUsesTotal
  ) {
    return { className: styles.chipGray, label: couponsCopy.exhausted };
  }

  if (!coupon.isActive) return { className: styles.chipGray, label: couponsCopy.stateInactive };

  return { className: styles.chipOk, label: couponsCopy.stateActive };
}

function valueOf(coupon: AdminCoupon): string {
  return coupon.discountType === 'Percent'
    ? `${formatNumber(coupon.discountValue)} %`
    : formatMoney(coupon.discountValue);
}

function usageOf(coupon: AdminCoupon): string {
  const used = formatNumber(coupon.usedCount);

  return coupon.maxUsesTotal === null || coupon.maxUsesTotal === undefined
    ? used
    : `${used} / ${formatNumber(coupon.maxUsesTotal)}`;
}

function CouponsList() {
  const { show } = useToast();
  const list = useTableList(FILTERS, toQuery, listAdminCoupons);
  const { data, error, isFiltered, isLoading, reload, table } = list;
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [usagesOf, setUsagesOf] = useState<AdminCoupon | null>(null);
  const [formKey, setFormKey] = useState(0);
  const flow = useDeleteFlow<AdminCoupon>(deleteAdminCoupon, reload);

  const columns: DataTableColumn<AdminCoupon>[] = [
    {
      // The scope sits under the code: a column of its own pushes the row actions out of the frame's panel.
      cell: (coupon) => (
        <span>
          <b dir="ltr">{coupon.code}</b>
          <small className={styles.codeScope}>{couponsCopy.scopes[coupon.scope]}</small>
        </span>
      ),
      header: couponsCopy.columns.code,
      id: 'code',
      isPrimary: true,
    },
    {
      cell: (coupon) => (
        <span className={styles.nowrap}>{couponsCopy.types[coupon.discountType]}</span>
      ),
      header: couponsCopy.columns.type,
      id: 'type',
      priority: 'low',
    },
    {
      cell: (coupon) => <span className={styles.nowrap}>{valueOf(coupon)}</span>,
      header: couponsCopy.columns.value,
      id: 'value',
    },
    {
      cell: (coupon) => <span className={styles.nowrap}>{usageOf(coupon)}</span>,
      header: couponsCopy.columns.usage,
      id: 'usage',
    },
    {
      cell: (coupon) =>
        coupon.endsAt ? (
          <span className={styles.nowrap} title={formatDate(coupon.endsAt)}>
            {formatDayMonth(coupon.endsAt)}
          </span>
        ) : (
          copy.dash
        ),
      header: couponsCopy.columns.ends,
      id: 'ends',
      priority: 'low',
    },
    {
      cell: (coupon) => {
        const state = stateOf(coupon);

        return <span className={`${styles.chip} ${state.className}`}>{state.label}</span>;
      },
      header: couponsCopy.columns.status,
      id: 'status',
    },
    {
      cell: (coupon) => (
        <div className={styles.actionsRow}>
          <button
            aria-label={`${copy.edit} ${coupon.code}`}
            className={styles.iconButton}
            onClick={() => {
              setEditing(coupon);
              setFormKey((key) => key + 1);
            }}
            type="button"
          >
            <Icon name="settings" size="sm" />
          </button>
          <button
            aria-label={`${couponsCopy.usages} ${coupon.code}`}
            className={styles.iconButton}
            onClick={() => setUsagesOf(coupon)}
            type="button"
          >
            <Icon name="eye" size="sm" />
          </button>
          <button
            aria-label={`${copy.delete} ${coupon.code}`}
            className={styles.iconButton}
            onClick={() => flow.ask(coupon)}
            type="button"
          >
            <Icon name="trash" size="sm" />
          </button>
        </div>
      ),
      header: couponsCopy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];

  return (
    <section className={styles.page}>
      <PricingSubNav current="coupons" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{couponsCopy.title}</h1>
          <p className={styles.subtitle}>{couponsCopy.subtitle}</p>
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
            {couponsCopy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <FilterBar filters={FILTERS} onChange={table.setFilters} values={table.state.values} />
          {flow.blocked ? (
            <div className={styles.blocked} role="alert">
              <b>{couponsCopy.deleteBlockedTitle}</b>
              <span>{flow.blocked}</span>
              <button className={styles.iconButton} onClick={flow.dismissBlocked} type="button">
                <span aria-hidden="true">×</span>
                <span className={styles.srOnly}>{messages.admin.toastClose}</span>
              </button>
            </div>
          ) : null}
          <ConfirmDialog
            confirmLabel={couponsCopy.confirmDelete}
            description={couponsCopy.confirmDeleteBody}
            open={flow.target !== null}
            title={couponsCopy.confirmDeleteTitle.replace('{code}', flow.target?.code ?? '')}
            tone="danger"
            onConfirm={flow.confirm}
            onOpenChange={(open) => {
              if (!open) flow.cancel();
            }}
          />
          <DataTable
            columns={columns}
            getRowKey={(coupon) => String(coupon.id)}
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
        <CouponForm
          key={`${editing?.id ?? 'new'}-${formKey}`}
          editing={editing ?? undefined}
          onCancel={() => setEditing(null)}
          onChanged={reload}
          onSaved={() => {
            show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            setEditing(null);
            setFormKey((key) => key + 1);
            reload();
          }}
        />
      </div>
      <CouponUsages coupon={usagesOf} onClose={() => setUsagesOf(null)} />
    </section>
  );
}

// /admin/coupons: Coupons.Manage, even to read. The Marketing.Coupons flag gates only the customer side, so it is not
// checked here.
export function CouponsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.couponsManage}>
      <CouponsList />
    </RequirePermission>
  );
}
