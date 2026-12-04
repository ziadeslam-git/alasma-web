'use client';

import { useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, TablePagination } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { deleteAdminQuote, type AdminQuote } from '../api/quotes-api';
import { useQuotes } from '../hooks/use-quotes';
import { QuoteForm, TEXT_FIELD_ID } from './quote-form';
import { buildQuoteColumns } from './quotes-columns';
import styles from './quotes.module.css';

const copy = messages.admin.quotesPage;

function QuotesList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isLoading, reload, table } = useQuotes();
  const { show } = useToast();
  const [editing, setEditing] = useState<AdminQuote | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<AdminQuote | null>(null);
  const toast = (message: string) =>
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });

  // A new key remounts the form, so it starts from the quote it is given (or empty).
  function openForm(quote: AdminQuote | null) {
    setEditing(quote);
    setFormKey((key) => key + 1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;

    // A failure is thrown to the dialog, which keeps itself open and shows the message.
    try {
      await deleteAdminQuote(pendingDelete.id);
    } catch (cause) {
      throw new Error(getAdminErrorMessage(mapApiError(cause).messageKey));
    }

    if (editing?.id === pendingDelete.id) openForm(null);
    toast(copy.deleted);
    reload();
  }

  const columns = useMemo(
    () =>
      buildQuoteColumns({
        onDelete: setPendingDelete,
        onEdit: (quote) => {
          setEditing(quote);
          setFormKey((key) => key + 1);
        },
      }),
    [],
  );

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
            onClick={() => {
              openForm(null);
              document.getElementById(TEXT_FIELD_ID)?.focus();
            }}
          >
            <Icon name="plus" size="sm" />
            {copy.add}
          </button>
        </div>
      </header>
      <div className={styles.two}>
        <div className={styles.panel}>
          <DataTable
            columns={columns}
            getRowKey={(quote) => String(quote.id)}
            isError={error !== null}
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
        <QuoteForm
          key={formKey}
          editing={editing}
          onCancelEdit={() => openForm(null)}
          onSaved={(kind) => {
            toast(kind === 'created' ? copy.created : copy.updated);
            openForm(null);
            reload();
          }}
        />
      </div>
      <ConfirmDialog
        confirmLabel={copy.deleteConfirm}
        description={copy.deleteBody}
        open={pendingDelete !== null}
        title={copy.deleteTitle}
        tone="danger"
        onConfirm={confirmDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPendingDelete(null);
        }}
      />
    </section>
  );
}

// /admin/quotes: Content.Manage (the route hides itself when the Marketing.Quotes flag is off). `subNav` is the books
// sub-navigation, passed in by the route.
export function AdminQuotesPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.contentManage}>
      <QuotesList subNav={subNav} />
    </RequirePermission>
  );
}
