'use client';

import { useMemo, useState } from 'react';

import { DataTable } from '@/shared/ui/admin/data-table';

import { listAuditLogs, type AuditItem } from '../api/audit-api';
import { useLoad } from '../hooks/use-load';
import { AuditDetailsDialog } from './audit-details-dialog';
import { buildAuditColumns } from './log-columns';

const HISTORY_PAGE_SIZE = 20;

export type AuditHistoryProps = {
  // The audited type name (for example UserPermissionOverride) and the id text the API's `q` looks for.
  entity: string;
  q: string;
  // Bumped by the caller after a change it just saved, so the new line shows up.
  reloadKey: number;
};

// The newest audit rows of one entity, with the old and new values one click away. Needs Audit.View (the caller checks
// it), shows the first page only (the newest 20) and is read again when `reloadKey` changes.
export function AuditHistory({ entity, q, reloadKey }: AuditHistoryProps) {
  const [viewing, setViewing] = useState<AuditItem | null>(null);
  const history = useLoad(
    () => listAuditLogs({ entity, page: 1, pageSize: HISTORY_PAGE_SIZE, q }),
    reloadKey,
  );
  const columns = useMemo(() => buildAuditColumns({ onDetails: setViewing }), []);

  return (
    <>
      <DataTable
        columns={columns}
        getRowKey={(item) => String(item.id)}
        isError={history.error !== null}
        isLoading={history.isLoading}
        rows={history.data?.items ?? []}
        skeletonRows={3}
        onRetry={history.reload}
      />
      {viewing ? <AuditDetailsDialog item={viewing} onClose={() => setViewing(null)} /> : null}
    </>
  );
}
