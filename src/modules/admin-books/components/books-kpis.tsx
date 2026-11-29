'use client';

import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';
import { Skeleton } from '@/shared/ui/skeleton';

import { KPI_KEYS, useBookKpis, type KpiKey, type KpiValue } from '../hooks/use-book-kpis';
import styles from './admin-books.module.css';

const copy = messages.admin.books;
// design/AdmBooks.dc.html draws the last two cards (low stock, out of stock) in the warning colour.
const WARNING_KEYS: readonly KpiKey[] = ['lowStock', 'outOfPrint'];

function KpiNumber({ value }: { value: KpiValue }) {
  if (value.state === 'loading') return <Skeleton shape="block" size="sm" />;

  if (value.state === 'error') {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className={styles.srOnly}>{copy.kpiUnavailable}</span>
      </>
    );
  }

  return <>{formatNumber(value.value)}</>;
}

// design/AdmBooks.dc.html .ks. The numbers are the API's own totals; a card whose request failed shows a dash.
export function BooksKpis() {
  const kpis = useBookKpis();

  return (
    <section aria-label={copy.kpiLabel} className={styles.kpis}>
      {KPI_KEYS.map((key) => (
        <div
          key={key}
          className={`${styles.kpi} ${WARNING_KEYS.includes(key) ? styles.kpiWarn : ''}`}
          data-kpi={key}
        >
          <span className={styles.kpiLabel}>{copy.kpis[key]}</span>
          <b className={styles.kpiValue}>
            <KpiNumber value={kpis[key]} />
          </b>
        </div>
      ))}
    </section>
  );
}
