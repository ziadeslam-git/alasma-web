import messages from '@/i18n/messages/ar.json';
import { formatNumber } from '@/shared/lib/format';
import { Skeleton } from '@/shared/ui/skeleton';

import type { CountValue } from '../hooks/use-payment-queue';
import styles from './admin-payments.module.css';

const copy = messages.admin.payments;

export type PaymentKpiKey = keyof typeof copy.kpis;

// The frame draws the first and the last card in red: they are the ones that need the owner now.
const WARNING_KEYS: ReadonlySet<PaymentKpiKey> = new Set(['waiting', 'expiring']);
const KPI_ORDER: readonly PaymentKpiKey[] = ['waiting', 'confirmedToday', 'rejected', 'expiring'];

function KpiNumber({ value }: { value: CountValue }) {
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

// design/AdmPayments.dc.html .ks. "Confirmed today" has no API (the payment list has no date filter), so that card shows
// the neutral dash; "expiring in 6 hours" is counted from the rows that were loaded.
export function PaymentsKpis({ values }: { values: Record<PaymentKpiKey, CountValue> }) {
  return (
    <section aria-label={copy.kpiLabel} className={styles.kpis}>
      {KPI_ORDER.map((key) => (
        <div
          key={key}
          className={`${styles.kpi} ${WARNING_KEYS.has(key) ? styles.kpiWarn : ''}`}
          data-kpi={key}
        >
          <span className={styles.kpiLabel}>{copy.kpis[key]}</span>
          <b className={styles.kpiValue}>
            <KpiNumber value={values[key]} />
          </b>
        </div>
      ))}
    </section>
  );
}
