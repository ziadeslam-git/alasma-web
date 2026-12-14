'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatMoney } from '@/shared/lib/format';

import type { DashboardSummary } from '../api/dashboard-api';
import type { CardLoad } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';
import { GoalForm } from './goal-form';

const copy = messages.admin.dashboard;
const NO_VALUE = '—';

// "هدف المبيعات الشهري" of the frame: this month's realized revenue against the goal the owner set. The bar is only a
// picture of the two API numbers.
export function GoalCard({ state }: { state: CardLoad<DashboardSummary> }) {
  const canEdit = useCan(ADMIN_PERMISSIONS.settingsManage);
  // The summary is cached for a minute, so the value just saved wins over it.
  const [saved, setSaved] = useState<{ goal: number | null } | null>(null);
  const { data } = state;
  const goal = saved ? saved.goal : (data?.monthlySalesGoal ?? null);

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
            </div>
            <progress
              aria-label={copy.balance.goalTitle}
              className={styles.hat}
              max={goal ?? 1}
              value={goal === null ? 0 : data.month.revenueRealized}
            />
            <div className={styles.goalRow}>
              <span>
                <b>{formatMoney(data.month.revenueRealized)}</b> {copy.balance.goalAchieved}
              </span>
              <span>{goal === null ? NO_VALUE : formatMoney(goal)}</span>
            </div>
            {canEdit ? (
              <GoalForm
                goal={goal}
                key={goal ?? 'none'}
                onSaved={(next) => setSaved({ goal: next })}
              />
            ) : null}
          </>
        ) : null}
      </CardState>
    </section>
  );
}
