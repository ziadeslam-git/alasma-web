'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  cancelAdminReservation,
  fulfillAdminReservation,
  type AdminReservation,
} from '../api/reservations-api';
import { SEARCH_KEY, useReservations } from '../hooks/use-reservations';
import { ReservationEditDialog } from './reservation-edit-dialog';
import { BOOK_FIELD_ID, ReservationForm } from './reservation-form';
import { ReservationRequestsPanel } from './reservation-requests-panel';
import { buildReservationColumns } from './reservations-columns';
import styles from './reservations.module.css';
import { SEARCH_DEBOUNCE_MS } from '@/shared/config/timing';

const copy = messages.admin.reservationsPage;

type Pending = { kind: 'cancel' | 'fulfill'; reservation: AdminReservation };

function ReservationsList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isFiltered, isLoading, reload, table } = useReservations();
  const { show } = useToast();
  const [pending, setPending] = useState<Pending | null>(null);
  const [editing, setEditing] = useState<AdminReservation | null>(null);
  const [search, setSearch] = useState(table.state.values[SEARCH_KEY] ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = (message: string) =>
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });

  function onSearch(value: string) {
    setSearch(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(
      () => table.setFilters({ [SEARCH_KEY]: value.trim() || null }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  async function confirm() {
    if (!pending) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      if (pending.kind === 'cancel') await cancelAdminReservation(pending.reservation.id);
      else await fulfillAdminReservation(pending.reservation.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    toast(pending.kind === 'cancel' ? copy.cancelled : copy.fulfilled);
    reload();
  }

  const columns = useMemo(
    () =>
      buildReservationColumns({
        onCancel: (reservation) => setPending({ kind: 'cancel', reservation }),
        onEdit: setEditing,
        onFulfill: (reservation) => setPending({ kind: 'fulfill', reservation }),
      }),
    [],
  );
  const isCancel = pending?.kind === 'cancel';
  const book = pending?.reservation.bookTitle ?? '';

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button
            className={styles.addButton}
            type="button"
            onClick={() => document.getElementById(BOOK_FIELD_ID)?.focus()}
          >
            <Icon name="plus" size="sm" />
            {copy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <span aria-hidden="true" className={styles.searchIcon}>
                <Icon name="search" size="sm" />
              </span>
              <Input
                aria-label={copy.searchLabel}
                maxLength={100}
                placeholder={copy.searchPlaceholder}
                type="search"
                value={search}
                onChange={(event) => onSearch(event.target.value)}
              />
            </div>
          </div>
          <DataTable
            columns={columns}
            getRowKey={(reservation) => String(reservation.id)}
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
        <ReservationForm
          onCreated={() => {
            toast(copy.created);
            reload();
          }}
        />
      </div>
      <ReservationRequestsPanel />
      {editing ? (
        <ReservationEditDialog
          key={editing.id}
          reservation={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            toast(copy.updated);
            reload();
          }}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={isCancel ? copy.cancelConfirm : copy.fulfillConfirm}
        description={isCancel ? copy.cancelBody : copy.fulfillBody}
        open={pending !== null}
        title={(isCancel ? copy.cancelTitle : copy.fulfillTitle).replace('{book}', book)}
        tone={isCancel ? 'danger' : 'normal'}
        onConfirm={confirm}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPending(null);
        }}
      />
    </section>
  );
}

// /admin/reservations: Reservations.Manage. `subNav` is the orders sub-navigation, passed in by the route.
export function AdminReservationsPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.reservationsManage}>
      <ReservationsList subNav={subNav} />
    </RequirePermission>
  );
}
