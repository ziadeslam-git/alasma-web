'use client';

import messages from '@/i18n/messages/ar.json';
import { Input } from '@/shared/ui/input';

import type { BookRequestKind } from '../api/book-requests-api';
import { isEditableChange, type ChangesDraft } from '../lib/edited-changes';
import type { ChangeRow } from '../lib/change-rows';
import styles from './book-requests.module.css';

const copy = messages.admin.bookRequestsPage.details;

export type ChangesTableProps = {
  changes: unknown;
  draft: ChangesDraft | null;
  invalidKeys: readonly string[];
  kind: BookRequestKind;
  onDraftChange: (key: string, text: string) => void;
  rows: readonly ChangeRow[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// The requested values, row by row. While the owner edits (draft is set), plain text and number rows become inputs;
// the rest stay text.
export function ChangesTable({
  changes,
  draft,
  invalidKeys,
  kind,
  onDraftChange,
  rows,
}: ChangesTableProps) {
  const raw = isRecord(changes) ? changes : {};

  return (
    <table className={styles.changes}>
      <thead>
        <tr>
          <th scope="col">{copy.field}</th>
          {kind === 'Create' ? null : <th scope="col">{copy.now}</th>}
          <th scope="col">{copy.requested}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const isEditing = draft !== null && isEditableChange(row.key, raw[row.key]);

          return (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              {kind === 'Create' ? null : <td>{row.current ?? '—'}</td>}
              <td className={row.current !== row.value ? styles.changed : undefined}>
                {isEditing ? (
                  <Input
                    aria-invalid={invalidKeys.includes(row.key) || undefined}
                    aria-label={copy.editField.replace('{field}', row.label)}
                    inputMode={typeof raw[row.key] === 'number' ? 'decimal' : undefined}
                    value={draft[row.key] ?? ''}
                    onChange={(event) => onDraftChange(row.key, event.target.value)}
                  />
                ) : (
                  row.value
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
