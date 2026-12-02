'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { downloadBlob, getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import {
  openProtectedDocument,
  ProtectedDocumentPopupBlockedError,
} from '@/shared/lib/open-protected-document';
import { Button } from '@/shared/ui/button';
import { useToast } from '@/shared/ui/toast';

import { getReportCsv, getReportHtml } from '../api/reports-api';
import type { ReportQuery } from '../lib/reports';
import styles from './reports.module.css';

const copy = messages.admin.reportsPage;
const FORBIDDEN = 403;
const FEATURE_DISABLED = 'feature_disabled';

function failureText(cause: unknown, fallback: string): string {
  if (cause instanceof ProtectedDocumentPopupBlockedError) return copy.export.popupBlocked;
  if (cause instanceof ApiError && cause.status === FORBIDDEN && cause.code === FEATURE_DISABLED) {
    return copy.export.disabledHint;
  }
  if (cause instanceof ApiError) return getAdminErrorMessage(mapApiError(cause).messageKey);

  return fallback;
}

export type ExportBarProps = { canExport: boolean; query: ReportQuery };

// CSV (fetch + Blob with the Bearer token; the file name is the one in Content-Disposition) and the printable page
// (opened in a tab by openProtectedDocument). Both need the Reports.Export flag: while it is off the buttons are
// disabled and say who can switch it on. The API enforces the same rule with 403 feature_disabled.
export function ExportBar({ canExport, query }: ExportBarProps) {
  const { show } = useToast();
  const [isDownloading, setDownloading] = useState(false);
  const fail = (text: string) =>
    show(text, { closeLabel: messages.admin.toastClose, kind: 'error' });

  const downloadCsv = async () => {
    setDownloading(true);

    try {
      const file = await getReportCsv(query, `${copy.export.defaultName}-${query.report}.csv`);

      downloadBlob(file.blob, file.fileName);
    } catch (cause) {
      fail(failureText(cause, copy.export.csvFailed));
    } finally {
      setDownloading(false);
    }
  };

  const print = () => {
    openProtectedDocument(() => getReportHtml(query)).catch((cause: unknown) =>
      fail(failureText(cause, copy.export.printFailed)),
    );
  };

  return (
    <div className={styles.exportBar}>
      <div
        className={styles.exportButtons}
        title={canExport ? undefined : copy.export.disabledHint}
      >
        <Button
          disabled={!canExport}
          leadingIcon="chart"
          loading={isDownloading}
          onClick={downloadCsv}
          variant="outline"
        >
          {copy.export.csv}
        </Button>
        <Button disabled={!canExport} onClick={print} variant="outline">
          {copy.export.print}
        </Button>
      </div>
      {canExport ? null : <p className={styles.hint}>{copy.export.disabledHint}</p>}
    </div>
  );
}
