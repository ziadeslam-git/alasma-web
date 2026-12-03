'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney } from '@/shared/lib/format';

import type { DashboardSummary } from '../api/dashboard-api';
import type { CardLoad } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;
const NO_VALUE = '—';

// "هدف المبيعات الشهري" of the frame. The realized revenue is the real month number; the target has no setting or
// endpoint yet (backend request), so the bar stays empty and the target shows a dash with a "soon" tag.
export function GoalCard({ state }: { state: CardLoad<DashboardSummary> }) {
  const { data } = state;

  return (
    <section aria-label={copy.balance.goalTitle} className={styles.pan}>
      <CardState
        error={state.error}
        hasData={data !== null}
        isLoading={state.isLoading}
        onRetry={state.retry}
      >
        {data ? (
          <>
            <div className={styles.panHead}>
              <h2 className={styles.panH2Sm}>{copy.balance.goalTitle}</h2>
              <span className={styles.soonTag}>{copy.actionSoon}</span>
            </div>
            <div aria-hidden="true" className={styles.hat} />
            <div className={styles.goalRow}>
              <span>
                <b>{formatMoney(data.month.revenueRealized)}</b> {copy.balance.goalAchieved}
              </span>
              <span>{NO_VALUE}</span>
            </div>
          </>
        ) : null}
      </CardState>
    </section>
  );
}
