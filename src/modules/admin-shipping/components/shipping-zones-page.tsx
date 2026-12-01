'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatMoney } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';
import { StickySaveBar, UnsavedChangesGuard } from '@/shared/ui/admin/sticky-save-bar';
import { Input } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  bulkUpdateAdminShippingZones,
  listAdminShippingZones,
  type AdminShippingZone,
} from '../api/shipping-api';
import { useLoad } from '../hooks/use-load';
import { useOperation } from '../hooks/use-operation';
import {
  hasErrors,
  isDraftChanged,
  MAX_BULK_ZONES,
  toBodyItem,
  toDraft,
  validateDraft,
  type ZoneDraft,
} from '../lib/zone-draft';
import styles from './shipping.module.css';
import { ShippingSubNav } from './shipping-sub-nav';

const copy = messages.admin.shipping;
const SKELETON_ROWS = 8;

type Drafts = Record<number, ZoneDraft>;

function ZonesList() {
  const { show } = useToast();
  const load = useLoad(listAdminShippingZones);
  const operation = useOperation();
  const [saved, setSaved] = useState<Record<number, AdminShippingZone>>({});
  const [drafts, setDrafts] = useState<Drafts>({});
  const [deactivating, setDeactivating] = useState<AdminShippingZone | null>(null);

  const zones = (load.data ?? []).map((zone) => saved[zone.id] ?? zone);
  const pendingIds = Object.keys(drafts).map(Number);
  const pendingCount = pendingIds.length;
  const isOverLimit = pendingCount > MAX_BULK_ZONES;
  const hasInvalid = pendingIds.some((id) => hasErrors(validateDraft(drafts[id] as ZoneDraft)));

  function draftOf(zone: AdminShippingZone): ZoneDraft {
    return drafts[zone.id] ?? toDraft(zone);
  }

  // An edit that brings the row back to what the server holds is no edit: the draft is dropped.
  function edit(zone: AdminShippingZone, patch: Partial<ZoneDraft>) {
    const next = { ...draftOf(zone), ...patch };

    setDrafts((current) => {
      const rest = { ...current };

      if (isDraftChanged(next, zone)) rest[zone.id] = next;
      else delete rest[zone.id];

      return rest;
    });
  }

  function toggle(zone: AdminShippingZone, isActive: boolean) {
    // Only an active governorate that the server also holds as active asks first: it is the customers who lose it.
    if (!isActive && draftOf(zone).isActive && zone.isActive) setDeactivating(zone);
    else edit(zone, { isActive });
  }

  async function save() {
    if (isOverLimit || hasInvalid || pendingCount === 0) return;

    const items = pendingIds.flatMap((id) => {
      const item = toBodyItem(id, drafts[id] as ZoneDraft);

      return item ? [item] : [];
    });
    const result = await operation.run(() => bulkUpdateAdminShippingZones(items));

    // A failed bulk saved nothing: the drafts stay exactly as the admin left them.
    if (!result) return;

    setSaved((current) => ({
      ...current,
      ...Object.fromEntries(result.map((zone) => [zone.id, zone])),
    }));
    setDrafts({});
    show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  const columns: DataTableColumn<AdminShippingZone>[] = [
    {
      cell: (zone) => <span className={styles.cellZone}>{zone.nameAr}</span>,
      header: copy.columns.zone,
      id: 'zone',
      isPrimary: true,
    },
    {
      cell: (zone) => {
        const draft = draftOf(zone);
        const isInvalid = validateDraft(draft).price;

        return (
          <div className={styles.cellStack}>
            <Input
              aria-label={`${copy.columns.price} ${zone.nameAr}`}
              className={styles.cellInput}
              error={isInvalid}
              inputMode="decimal"
              onChange={(event) => edit(zone, { price: event.target.value })}
              value={draft.price}
            />
            {isInvalid ? <p className={styles.error}>{copy.priceInvalid}</p> : null}
          </div>
        );
      },
      header: copy.columns.price,
      id: 'price',
    },
    {
      cell: (zone) => {
        const draft = draftOf(zone);
        const isInvalid = validateDraft(draft).threshold;

        return (
          <div className={styles.cellStack}>
            <Input
              aria-label={`${copy.columns.threshold} ${zone.nameAr}`}
              className={styles.cellInput}
              error={isInvalid}
              inputMode="decimal"
              onChange={(event) => edit(zone, { threshold: event.target.value })}
              placeholder={copy.thresholdPlaceholder}
              value={draft.threshold}
            />
            {isInvalid ? <p className={styles.error}>{copy.thresholdInvalid}</p> : null}
            <span className={styles.hint}>
              {zone.effectiveFreeShippingThreshold === null
                ? copy.noThreshold
                : copy.effectiveThreshold.replace(
                    '{amount}',
                    formatMoney(zone.effectiveFreeShippingThreshold),
                  )}
            </span>
          </div>
        );
      },
      header: copy.columns.threshold,
      id: 'threshold',
    },
    {
      cell: (zone) => {
        const draft = draftOf(zone);
        const isInvalid = validateDraft(draft).days;

        return (
          <div className={styles.cellStack}>
            <Input
              aria-label={`${copy.columns.days} ${zone.nameAr}`}
              className={styles.cellInput}
              error={isInvalid}
              inputMode="numeric"
              onChange={(event) => edit(zone, { days: event.target.value })}
              value={draft.days}
            />
            {isInvalid ? <p className={styles.error}>{copy.daysInvalid}</p> : null}
          </div>
        );
      },
      header: copy.columns.days,
      id: 'days',
    },
    {
      cell: (zone) => {
        const { isActive } = draftOf(zone);

        return (
          <div className={styles.statusCell}>
            <label className={styles.sw}>
              <input
                aria-label={copy.toggleLabel.replace('{name}', zone.nameAr)}
                checked={isActive}
                onChange={(event) => toggle(zone, event.target.checked)}
                role="switch"
                type="checkbox"
              />
              <i aria-hidden="true" />
            </label>
            <span className={`${styles.chip} ${isActive ? styles.chipOk : styles.chipOff}`}>
              {isActive ? copy.active : copy.inactive}
            </span>
          </div>
        );
      },
      header: copy.columns.status,
      id: 'status',
    },
  ];

  return (
    <section className={styles.page}>
      <ShippingSubNav />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>
      <div className={styles.panel}>
        <p className={styles.infon}>{copy.notice}</p>
        {pendingCount > 0 ? (
          <p aria-live="polite" className={styles.pending}>
            {copy.pending.replace('{count}', String(pendingCount))}
          </p>
        ) : null}
        {isOverLimit ? (
          <p className={styles.blocked} role="alert">
            {copy.tooMany
              .replace('{count}', String(pendingCount))
              .replace('{max}', String(MAX_BULK_ZONES))}
          </p>
        ) : null}
        {hasInvalid ? (
          <p className={styles.blocked} role="alert">
            {copy.hasErrors}
          </p>
        ) : null}
        {operation.error ? (
          <p className={styles.blocked} role="alert">
            {copy.saveFailed} {operation.error}
          </p>
        ) : null}
        <DataTable
          columns={columns}
          getRowKey={(zone) => String(zone.id)}
          isError={load.error !== null}
          isLoading={load.isLoading}
          onRetry={load.reload}
          rows={zones}
          skeletonRows={SKELETON_ROWS}
        />
      </div>
      <StickySaveBar
        isDirty={pendingCount > 0}
        isSaving={operation.isPending}
        onRevert={() => {
          operation.clearError();
          setDrafts({});
        }}
        onSave={() => void save()}
      />
      <UnsavedChangesGuard isDirty={pendingCount > 0} />
      <ConfirmDialog
        confirmLabel={copy.deactivateConfirm}
        description={copy.deactivateDescription.replaceAll('{name}', deactivating?.nameAr ?? '')}
        onConfirm={() => {
          if (deactivating) edit(deactivating, { isActive: false });
          setDeactivating(null);
        }}
        onOpenChange={(open) => {
          if (!open) setDeactivating(null);
        }}
        open={deactivating !== null}
        title={copy.deactivateTitle.replace('{name}', deactivating?.nameAr ?? '')}
        tone="danger"
      />
    </section>
  );
}

// /admin/shipping/zones: Shipping.Manage, to read and to save. One bulk call saves every pending edit (all or nothing).
export function ShippingZonesPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.shippingManage}>
      <ZonesList />
    </RequirePermission>
  );
}
