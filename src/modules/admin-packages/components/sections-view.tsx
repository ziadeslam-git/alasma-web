'use client';

import { useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import { deleteSection, listSections, type PackageSection } from '../api/packages-api';
import { useLoad } from '../hooks/use-load';
import { useNotify } from '../hooks/use-notify';
import styles from './packages.module.css';
import { SectionModal } from './section-modal';

const copy = messages.admin.packagesPage;

type Modal = { editing: PackageSection | null } | null;

// The sections: name, months, how many packages. A section with packages cannot be deleted (409 package_sections_has_packages,
// shown as a toast with its own Arabic text).
export function SectionsView({ newRequest }: { newRequest: number }) {
  const [reloadCount, setReloadCount] = useState(0);
  const { data, error, isLoading } = useLoad(listSections, `s${reloadCount}`);
  const notify = useNotify();
  const [modal, setModal] = useState<Modal>(null);
  const [toDelete, setToDelete] = useState<PackageSection | null>(null);
  const [handledRequest, setHandledRequest] = useState(newRequest);

  if (newRequest !== handledRequest) {
    setHandledRequest(newRequest);
    setModal({ editing: null });
  }

  const reload = () => setReloadCount((count) => count + 1);
  const columns = useMemo<DataTableColumn<PackageSection>[]>(
    () => [
      {
        cell: (section) => <b>{section.name}</b>,
        header: copy.sections.name,
        id: 'name',
        isPrimary: true,
      },
      {
        cell: (section) =>
          copy.sections.monthsCell.replace('{count}', String(section.durationMonths)),
        header: copy.sections.months,
        id: 'months',
      },
      { cell: (section) => section.packageCount, header: copy.sections.packages, id: 'packages' },
      {
        cell: (section) => (
          <span className={`${styles.chip} ${section.isActive ? styles.chipOk : styles.chipGray}`}>
            {section.isActive ? copy.status.active : copy.status.hidden}
          </span>
        ),
        header: copy.sections.status,
        id: 'status',
      },
      {
        cell: (section) => (
          <div className={styles.acts}>
            <button
              aria-label={`${copy.common.edit}: ${section.name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => setModal({ editing: section })}
            >
              <Icon name="settings" size="sm" />
            </button>
            <button
              aria-label={`${copy.common.delete}: ${section.name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => setToDelete(section)}
            >
              <Icon name="trash" size="sm" />
            </button>
          </div>
        ),
        header: copy.sections.actions,
        id: 'actions',
        isActions: true,
      },
    ],
    [],
  );

  return (
    <div className={styles.panel}>
      <DataTable
        columns={columns}
        getRowKey={(section) => String(section.id)}
        isError={error !== null}
        isFiltered={false}
        isLoading={isLoading}
        rows={data ?? []}
        skeletonRows={3}
        onRetry={reload}
      />
      {modal ? (
        <SectionModal
          editing={modal.editing}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            reload();
          }}
        />
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.deleteConfirm}
        description={copy.sections.deleteBody}
        open={toDelete !== null}
        title={copy.sections.deleteTitle}
        tone="danger"
        onConfirm={async () => {
          if (toDelete) await notify.guard(() => deleteSection(toDelete.id), copy.sections.deleted);
          reload();
        }}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
      />
    </div>
  );
}
