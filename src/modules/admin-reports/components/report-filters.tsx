'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';

import {
  GROUP_BY_OPTIONS,
  hasGroupBy,
  hasRange,
  rangeProblem,
  type ReportQuery,
} from '../lib/reports';
import styles from './reports.module.css';

const copy = messages.admin.reportsPage;
const groupLabels: Record<string, string> = copy.groupBy;
const problemText = {
  order: copy.filters.rangeOrder,
  required: copy.filters.rangeRequired,
  tooLong: copy.filters.rangeTooLong,
};

export type ReportFiltersProps = {
  onApply: (query: ReportQuery) => void;
  query: ReportQuery;
};

// The filters of the picked report. The draft lives here; the URL (and the request) change only on "show report", and
// only when the period passes the same rules the API has (both dates, from <= to, at most 366 days).
export function ReportFilters({ onApply, query }: ReportFiltersProps) {
  const [draft, setDraft] = useState(query);
  const problem = hasRange(query.report) ? rangeProblem(draft.from, draft.to) : null;

  if (!hasRange(query.report)) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();

    if (problem === null) onApply(draft);
  };

  return (
    <form className={styles.filters} noValidate onSubmit={submit}>
      <Field label={copy.filters.from}>
        <Input
          onChange={(event) => setDraft({ ...draft, from: event.target.value })}
          type="date"
          value={draft.from}
        />
      </Field>
      <Field label={copy.filters.to}>
        <Input
          onChange={(event) => setDraft({ ...draft, to: event.target.value })}
          type="date"
          value={draft.to}
        />
      </Field>
      {hasGroupBy(query.report) ? (
        <Field label={copy.filters.groupBy}>
          <select
            aria-label={copy.filters.groupBy}
            className={styles.select}
            onChange={(event) => setDraft({ ...draft, groupBy: event.target.value })}
            value={draft.groupBy}
          >
            {GROUP_BY_OPTIONS[query.report].map((option) => (
              <option key={option} value={option}>
                {groupLabels[option]}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <Button disabled={problem !== null} type="submit">
        {copy.filters.apply}
      </Button>
      {problem ? (
        <p className={styles.problem} role="alert">
          {problemText[problem]}
        </p>
      ) : null}
    </form>
  );
}
