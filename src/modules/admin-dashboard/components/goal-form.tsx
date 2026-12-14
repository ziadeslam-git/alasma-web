'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { Button } from '@/shared/ui/button';

import { setSalesGoal } from '../api/dashboard-api';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard.goal;

type GoalFormProps = { goal: number | null; onSaved: (goal: number | null) => void };

export function GoalForm({ goal, onSaved }: GoalFormProps) {
  const [value, setValue] = useState(goal === null ? '' : String(goal));
  const [error, setError] = useState('');
  const [isSaving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    // An empty box removes the goal.
    const amount = value.trim() === '' ? null : Number(value);

    if (amount !== null && !(amount > 0)) {
      setError(copy.invalid);

      return;
    }

    setSaving(true);
    setError('');

    try {
      await setSalesGoal(amount);
      onSaved(amount);
    } catch (cause) {
      setError(cause instanceof ApiError ? getApiErrorMessage(cause) : copy.failed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={styles.goalForm} noValidate onSubmit={(event) => void submit(event)}>
      <label className={styles.goalLabel}>
        {copy.label}
        <input
          className={styles.goalInput}
          inputMode="decimal"
          onChange={(event) => setValue(event.target.value)}
          value={value}
        />
      </label>
      <Button disabled={isSaving} size="sm" type="submit" variant="outline">
        {copy.save}
      </Button>
      {error ? (
        <p className={styles.goalError} role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
