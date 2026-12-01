'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatDate } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';

import { type AdminPage, type AdminPageListItem, listAdminPages } from '../api/pages-api';
import { useLoad } from '../hooks/use-load';
import { PageEditor } from './page-editor';
import styles from './pages.module.css';
import { PagesSubNav } from './pages-sub-nav';

const copy = messages.admin.pages;
const tableCopy = messages.admin.table;
const SKELETON_ROWS = 5;

function PagesBody() {
  const list = useLoad(listAdminPages);
  const [selected, setSelected] = useState<string | null>(null);
  const [isDirty, setDirty] = useState(false);
  const [wanted, setWanted] = useState<string | null>(null);
  // The rows the user saved in this visit: the list shows the new title and date without another request.
  const [saved, setSaved] = useState<Record<string, AdminPageListItem>>({});
  const rows = (list.data ?? []).map((row) => saved[row.key] ?? row);
  const active = rows.find((row) => row.key === selected) ?? rows[0];

  function choose(key: string) {
    if (key === active?.key) return;

    if (isDirty) {
      setWanted(key);

      return;
    }

    setSelected(key);
  }

  function remember(page: AdminPage) {
    setSaved((current) => ({
      ...current,
      [page.key]: { key: page.key, title: page.title, updatedAt: page.updatedAt },
    }));
  }

  if (list.isLoading) {
    return (
      <div
        aria-label={tableCopy.loadingLabel}
        aria-busy="true"
        className={styles.pan}
        role="status"
      >
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <Skeleton key={index} size="lg" />
        ))}
      </div>
    );
  }

  if (list.error) {
    return (
      <EmptyState
        action={
          <Button onClick={list.reload} variant="outline">
            {tableCopy.retry}
          </Button>
        }
        description={tableCopy.errorDescription}
        icon="x"
        title={tableCopy.errorTitle}
        variant="error"
      />
    );
  }

  if (!active) {
    return <EmptyState description={copy.emptyDescription} icon="search" title={copy.empty} />;
  }

  return (
    <div className={styles.two}>
      <section aria-label={copy.listLabel} className={styles.pan}>
        <ul className={styles.list}>
          {rows.map((row) => (
            <li key={row.key} className={styles.rowc}>
              <span>
                <b>{row.title}</b>
                <br />
                <small className={styles.muted}>
                  {copy.updatedAt.replace('{date}', formatDate(row.updatedAt))}
                </small>
              </span>
              <Button
                aria-current={row.key === active.key ? 'true' : undefined}
                aria-label={`${copy.edit}: ${row.title}`}
                onClick={() => choose(row.key)}
                size="sm"
                variant={row.key === active.key ? 'soft' : 'outline'}
              >
                {copy.edit}
              </Button>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label={copy.editorLabel} className={styles.pan}>
        <h2>{copy.editing.replace('{title}', active.title)}</h2>
        <PageEditor
          key={active.key}
          onDirtyChange={setDirty}
          onSaved={remember}
          pageKey={active.key}
        />
      </section>
      <ConfirmDialog
        confirmLabel={copy.discardConfirm}
        description={copy.discardDescription}
        onConfirm={() => {
          setDirty(false);
          setSelected(wanted);
          setWanted(null);
        }}
        onOpenChange={(open) => {
          if (!open) setWanted(null);
        }}
        open={wanted !== null}
        title={copy.discardTitle}
        tone="danger"
      />
    </div>
  );
}

// /admin/pages: Pages.Manage (it works even while the Cms.StaticPages flag is closed: the flag only hides the public
// pages). The list on the wide side is the pages the API returns; the form edits the chosen one.
export function AdminPagesPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.pagesManage}>
      <section className={styles.page}>
        <PagesSubNav />
        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.subtitle}>{copy.subtitle}</p>
          </div>
        </header>
        <PagesBody />
      </section>
    </RequirePermission>
  );
}
