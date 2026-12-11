'use client';

import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';

import { fillTemplate, type PermissionGroup, type PermissionRow } from '../lib/access';
import styles from './permissions.module.css';
import { Toggle } from './toggle';

const copy = messages.admin.permissionsPage.permissions;

export type PermissionTableProps = {
  groups: readonly PermissionGroup[];
  onToggle: (row: PermissionRow, enabled: boolean) => void;
  pending: ReadonlySet<string>;
  // The one-admin screen adds a column that says where each value comes from (the role or the account's own override).
  renderSource?: (row: PermissionRow) => ReactNode;
};

function note(row: PermissionRow): string | null {
  if (!row.isGrantable) return copy.notGrantable;
  if (row.isBlocked) return copy.blocked;

  return null;
}

// design/AdmPermissions.dc.html: permission / code / allow. One table per group of the catalog; a permission that a
// developer flag blocks (or that can never be granted) is dimmed and its switch cannot be used.
export function PermissionTable({ groups, onToggle, pending, renderSource }: PermissionTableProps) {
  return (
    <>
      {groups.map((group) => {
        const columns: DataTableColumn<PermissionRow>[] = [
          {
            cell: (row) => (
              <div className={row.isBlocked || !row.isGrantable ? styles.dim : undefined}>
                <b className={styles.permName}>{row.catalog.nameAr}</b>
                {row.catalog.isSensitive ? (
                  <span className={`${styles.chip} ${styles.chipSensitive}`}>{copy.sensitive}</span>
                ) : null}
                <small className={styles.permDescription}>{row.catalog.descriptionAr}</small>
              </div>
            ),
            header: copy.columns.name,
            id: 'name',
          },
          {
            cell: (row) => (
              <span className={styles.code} dir="ltr">
                {row.catalog.key}
              </span>
            ),
            header: copy.columns.code,
            id: 'code',
            priority: 'low',
          },
          {
            cell: (row) => {
              const reason = note(row);

              return (
                <div className={styles.allow}>
                  <Toggle
                    checked={row.enabled}
                    disabled={!row.isGrantable || row.isBlocked || pending.has(row.catalog.key)}
                    label={fillTemplate(copy.toggleLabel, { name: row.catalog.nameAr })}
                    onChange={(next) => onToggle(row, next)}
                  />
                  {reason ? <small className={styles.blockedNote}>{reason}</small> : null}
                </div>
              );
            },
            header: copy.columns.allow,
            id: 'allow',
          },
          ...(renderSource
            ? [{ cell: renderSource, header: copy.columns.source, id: 'source' }]
            : []),
        ];

        return (
          <section key={group.name} className={styles.group}>
            <h3 className={styles.groupTitle}>{group.name}</h3>
            <DataTable columns={columns} getRowKey={(row) => row.catalog.key} rows={group.rows} />
          </section>
        );
      })}
    </>
  );
}
