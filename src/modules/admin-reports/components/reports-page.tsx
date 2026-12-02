'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_FLAGS, ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { formatDate } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';

import { useReport } from '../hooks/use-report';
import {
  hasRange,
  parseReportQuery,
  rangeProblem,
  REPORT_KEYS,
  toSearch,
  type ReportQuery,
} from '../lib/reports';
import { ExportBar } from './export-bar';
import { ReportFilters } from './report-filters';
import { ReportTable } from './report-table';
import styles from './reports.module.css';

const copy = messages.admin.reportsPage;
const tableCopy = messages.admin.table;
const SKELETON_ROWS = 5;

function ReportsBody() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { user } = useAuth();
  const features = user?.features ?? [];
  const isOn = (key: string) =>
    features.some((feature) => feature.key === key && feature.isEnabled);
  const canExport = isOn(ADMIN_FLAGS.reportsExport);
  const query = parseReportQuery(new URLSearchParams(params.toString()));
  const isDashboardOn = isOn(ADMIN_FLAGS.reportsDashboard);
  // A period the API would refuse (missing, reversed, over 366 days) is explained by the filters and never requested.
  const isRangeValid = !hasRange(query.report) || rangeProblem(query.from, query.to) === null;
  const report = useReport(query, isDashboardOn && isRangeValid);

  const go = (next: ReportQuery) => {
    router.replace(`${pathname}?${toSearch(next)}`, { scroll: false });
  };

  if (!isDashboardOn) {
    return (
      <EmptyState
        description={copy.flagOff}
        headingLevel={1}
        icon="lock"
        title={copy.title}
        variant="error"
      />
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>
      </header>

      <div aria-label={copy.pickerLabel} className={styles.picker} role="group">
        {REPORT_KEYS.map((key) => (
          <Button
            key={key}
            aria-pressed={key === query.report}
            onClick={() => go(parseReportQuery(new URLSearchParams({ report: key })))}
            variant={key === query.report ? 'soft' : 'outline'}
          >
            {copy.reports[key]}
          </Button>
        ))}
      </div>

      <section aria-label={copy.definitionTitle} className={styles.pan}>
        <h2 className={styles.panTitle}>{copy.definitionTitle}</h2>
        <p className={styles.definition}>{copy.definitions[query.report]}</p>
        <ReportFilters key={toSearch(query)} onApply={go} query={query} />
      </section>

      <section aria-label={copy.reports[query.report]} className={styles.pan}>
        <div className={styles.resultHead}>
          <h2 className={styles.panTitle}>{copy.reports[query.report]}</h2>
          <ExportBar canExport={canExport} query={query} />
        </div>
        {hasRange(query.report) ? (
          <p className={styles.meta}>
            {copy.meta.period
              .replace('{from}', formatDate(query.from))
              .replace('{to}', formatDate(query.to))}
          </p>
        ) : null}
        {report.isLoading ? (
          <div aria-busy="true" aria-label={tableCopy.loadingLabel} role="status">
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <Skeleton key={index} size="lg" />
            ))}
          </div>
        ) : null}
        {report.error ? (
          <EmptyState
            action={
              <Button onClick={report.retry} variant="outline">
                {tableCopy.retry}
              </Button>
            }
            description={getAdminErrorMessage(report.error.messageKey)}
            headingLevel={3}
            icon="x"
            title={tableCopy.errorTitle}
            variant="error"
          />
        ) : null}
        {report.data ? (
          <>
            <p className={styles.meta}>
              {copy.meta.generatedAt.replace('{time}', report.data.generatedAtCairo)}
            </p>
            {report.data.rows.length === 0 ? <p className={styles.muted}>{copy.empty}</p> : null}
            <ReportTable data={report.data} groupBy={query.groupBy} report={query.report} />
          </>
        ) : null}
      </section>
    </div>
  );
}

// /admin/reports: Reports.View and the Reports.Dashboard flag. The export buttons also need the Reports.Export flag.
export function ReportsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.reportsView}>
      <ReportsBody />
    </RequirePermission>
  );
}
