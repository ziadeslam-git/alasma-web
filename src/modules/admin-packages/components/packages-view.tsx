'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';

import {
  deletePackage,
  duplicatePackage,
  listPackages,
  listSections,
  reorderPackages,
  setPackageStatus,
  type PackageListItem,
} from '../api/packages-api';
import { useLoad } from '../hooks/use-load';
import { useNotify } from '../hooks/use-notify';
import { shift } from '../lib/reorder';
import { PackageCard } from './package-card';
import { PackageEditor } from './package-editor';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage;

type Editor = { id: number | null } | null;

// The frame's body: for each section a label with the count, then the cards. The «باقة جديدة» button is in the header.
export function PackagesView({ newRequest }: { newRequest: number }) {
  const [reloadCount, setReloadCount] = useState(0);
  const notify = useNotify();
  const [editor, setEditor] = useState<Editor>(null);
  const [toHide, setToHide] = useState<PackageListItem | null>(null);
  const [toDelete, setToDelete] = useState<PackageListItem | null>(null);
  const [handledRequest, setHandledRequest] = useState(newRequest);
  const sections = useLoad(listSections, `s${reloadCount}`);
  const packs = useLoad(() => listPackages(), `p${reloadCount}`);

  // The page's «باقة جديدة» button bumps `newRequest`; adjusting state during render is the supported way to react to it.
  if (newRequest !== handledRequest) {
    setHandledRequest(newRequest);
    setEditor({ id: null });
  }

  const reload = () => setReloadCount((count) => count + 1);

  async function run(action: () => Promise<void>, okText: string) {
    try {
      await action();
      notify.ok(okText);
    } catch (cause) {
      notify.fail(cause);
    }

    reload();
  }

  function move(pack: PackageListItem, group: PackageListItem[], step: -1 | 1) {
    const ids = shift(
      group.map((item) => item.id),
      pack.id,
      step,
    );

    void run(() => reorderPackages(pack.sectionId, ids), copy.reordered);
  }

  if (sections.error || packs.error) {
    const key = (sections.error ?? packs.error)?.messageKey ?? '';

    return (
      <div className={styles.note} role="alert">
        <p>{getAdminErrorMessage(key)}</p>
        <Button variant="outline" onClick={reload}>
          {copy.common.retry}
        </Button>
      </div>
    );
  }

  // Only the very first read blocks the page; a reload keeps the cards and an open editor in place.
  if (sections.data === null || packs.data === null) {
    return (
      <p className={styles.note} role="status">
        {copy.common.loading}
      </p>
    );
  }

  const list = packs.data ?? [];
  const visibleSections = sections.data ?? [];

  return (
    <>
      {visibleSections.map((section) => {
        const group = list.filter((item) => item.sectionId === section.id);

        return (
          <section key={section.id} aria-label={section.name}>
            <div className={styles.secLabel}>
              {section.name}
              <small>{copy.countLabel.replace('{count}', String(group.length))}</small>
            </div>
            {group.length === 0 ? (
              <p className={styles.note}>{copy.empty}</p>
            ) : (
              <div className={`${styles.grid} ${group.length >= 4 ? styles.gridFour : ''}`}>
                {group.map((pack, index) => (
                  <PackageCard
                    key={pack.id}
                    isFirst={index === 0}
                    isLast={index === group.length - 1}
                    pack={pack}
                    actions={{
                      onDelete: () => setToDelete(pack),
                      onDuplicate: () =>
                        void run(async () => {
                          await duplicatePackage(pack.id);
                        }, copy.card.copyKept),
                      onEdit: () => setEditor({ id: pack.id }),
                      onMove: (step) => move(pack, group, step),
                      onToggle: () =>
                        pack.isActive
                          ? setToHide(pack)
                          : void run(() => setPackageStatus(pack.id, true), copy.shown),
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
      {editor ? (
        <PackageEditor
          packageId={editor.id}
          sections={sections.data ?? []}
          onChanged={reload}
          onClose={() => setEditor(null)}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.hideConfirm}
        description={copy.hideBody}
        open={toHide !== null}
        title={copy.hideTitle}
        onConfirm={async () => {
          if (toHide) await notify.guard(() => setPackageStatus(toHide.id, false), copy.hidden);
          reload();
        }}
        onOpenChange={(open) => {
          if (!open) setToHide(null);
        }}
      />
      <ConfirmDialog
        confirmLabel={copy.deleteConfirm}
        description={copy.deleteBody}
        open={toDelete !== null}
        title={copy.deleteTitle}
        tone="danger"
        onConfirm={async () => {
          if (toDelete) await notify.guard(() => deletePackage(toDelete.id), copy.deleted);
          reload();
        }}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
      />
    </>
  );
}
