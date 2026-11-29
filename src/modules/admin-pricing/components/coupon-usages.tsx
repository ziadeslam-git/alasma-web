'use client';

import Link from 'next/link';
import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import { formatDateTime, formatMoney } from '@/shared/lib/format';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';
import { Button } from '@/shared/ui/button';
import { Modal } from '@/shared/ui/modal';

import {
  listAdminCouponUsages,
  USAGES_PAGE_SIZE,
  type AdminCoupon,
  type AdminCouponUsage,
} from '../api/coupons-api';
import { useLoad } from '../hooks/use-load';
import styles from './pricing.module.css';

const copy = messages.admin.pricing;
const usagesCopy = copy.coupons;

const columns: DataTableColumn<AdminCouponUsage>[] = [
  {
    cell: (usage) => (
      <div className={styles.cellBook}>
        <div>
          <b>{usage.userName}</b>
          <small dir="ltr">{usage.userEmail ?? ''}</small>
        </div>
      </div>
    ),
    header: usagesCopy.usageColumns.user,
    id: 'user',
    isPrimary: true,
  },
  {
    cell: (usage) => (
      <Link dir="ltr" href={`${routes.admin}/orders/${encodeURIComponent(usage.orderId)}`}>
        {usage.orderNumber}
      </Link>
    ),
    header: usagesCopy.usageColumns.order,
    id: 'order',
  },
  {
    cell: (usage) => formatMoney(usage.discountAmount),
    header: usagesCopy.usageColumns.amount,
    id: 'amount',
  },
  {
    cell: (usage) => (
      <>
        {formatDateTime(usage.usedAt)}
        {usage.isOrderCancelled ? (
          <span className={`${styles.chip} ${styles.chipGray}`}>{usagesCopy.refunded}</span>
        ) : null}
      </>
    ),
    header: usagesCopy.usageColumns.date,
    id: 'date',
  },
];

function UsagesPage({ coupon, onPage, page }: UsagesBodyProps) {
  const load = useLoad(() => listAdminCouponUsages(coupon.id, page, USAGES_PAGE_SIZE));
  const data = load.data;

  return (
    <>
      <DataTable
        columns={columns}
        getRowKey={(usage) => String(usage.id)}
        isError={load.error !== null}
        isFiltered={false}
        isLoading={load.isLoading}
        onRetry={load.reload}
        rows={data?.items ?? []}
        skeletonRows={3}
      />
      {data && data.items.length === 0 && !load.error ? (
        <p className={styles.hint}>{usagesCopy.usagesEmpty}</p>
      ) : null}
      {data ? (
        <div className={styles.cardActions}>
          <Button disabled={page <= 1} onClick={() => onPage(page - 1)} variant="outline">
            {usagesCopy.prev}
          </Button>
          <Button disabled={!data.hasNextPage} onClick={() => onPage(page + 1)} variant="outline">
            {usagesCopy.next}
          </Button>
        </div>
      ) : null}
    </>
  );
}

type UsagesBodyProps = {
  coupon: AdminCoupon;
  onPage: (page: number) => void;
  page: number;
};

export type CouponUsagesProps = {
  coupon: AdminCoupon | null;
  onClose: () => void;
};

// "سجل الاستخدام": who used the coupon, in which order, for how much. A cancelled order is marked refunded.
export function CouponUsages({ coupon, onClose }: CouponUsagesProps) {
  const [page, setPage] = useState(1);

  return (
    <Modal
      closeLabel={usagesCopy.close}
      open={coupon !== null}
      size="lg"
      title={usagesCopy.usagesTitle.replace('{code}', coupon?.code ?? '')}
      onOpenChange={(open) => {
        if (!open) {
          setPage(1);
          onClose();
        }
      }}
    >
      {coupon ? (
        <UsagesPage key={`${coupon.id}-${page}`} coupon={coupon} page={page} onPage={setPage} />
      ) : null}
    </Modal>
  );
}
