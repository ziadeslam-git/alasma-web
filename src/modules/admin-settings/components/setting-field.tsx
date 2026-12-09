'use client';

import { useId } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Input } from '@/shared/ui/input';
import { Select } from '@/shared/ui/input/select';

import {
  BOOLEAN_VALUES,
  CANCELABLE_STATUSES,
  checkValue,
  kindOf,
  readSubFields,
  subFieldsOf,
  writeSubFields,
  type SettingIssue,
} from '../lib/setting-rules';
import type { StoreSettingItem } from '../api/settings-api';
import { labelOfSetting } from '../lib/describe-value';
import styles from './settings.module.css';

const copy = messages.admin.settings;
const hints: Record<string, string> = copy.hints;
const statuses: Record<string, string> = copy.statuses;
const subFieldLabels: Record<string, string> = copy.subFields;

type SettingFieldProps = {
  item: StoreSettingItem;
  onChange: (value: string) => void;
  value: string;
};

function issueText(issue: SettingIssue): string {
  const text = copy.issues[issue.code];

  return text.replace('{min}', String(issue.min ?? '')).replace('{max}', String(issue.max ?? ''));
}

function IssueList({ id, issues }: { id: string; issues: SettingIssue[] }) {
  if (issues.length === 0) return null;

  return (
    <p className={styles.error} id={id} role="alert">
      {issues.map(issueText).join(' ')}
    </p>
  );
}

function SubFieldInputs({ item, onChange, value }: SettingFieldProps) {
  const baseId = useId();
  const values = readSubFields(item.key, value);
  const issues = checkValue(item.key, value).issues;

  return (
    <div className={styles.subFields}>
      {subFieldsOf(item.key).map((name) => {
        const own = issues.filter((issue) => issue.field === name);
        const inputId = `${baseId}-${name}`;

        return (
          <div key={name} className={styles.lbl}>
            <label htmlFor={inputId}>{subFieldLabels[name] ?? name}</label>
            <Input
              aria-describedby={own.length > 0 ? `${inputId}-issue` : undefined}
              dir="ltr"
              error={own.length > 0}
              id={inputId}
              inputMode={kindOf(item.key) === 'transfer' ? 'tel' : 'text'}
              onChange={(event) =>
                onChange(writeSubFields(item.key, { ...values, [name]: event.target.value }))
              }
              value={values[name] ?? ''}
            />
            <IssueList id={`${inputId}-issue`} issues={own} />
          </div>
        );
      })}
    </div>
  );
}

// One setting as an input of its own type (number, choice, text, or the boxes of a JSON setting).
export function SettingField({ item, onChange, value }: SettingFieldProps) {
  const id = useId();
  const kind = kindOf(item.key);
  const label = labelOfSetting(item.key, item.description);
  const hint = hints[item.key] ?? '';
  const issues = checkValue(item.key, value).issues;

  if (kind === 'transfer' || kind === 'contact') {
    return (
      <fieldset className={`${styles.lbl} ${styles.full}`}>
        <legend>{label}</legend>
        {hint ? <small className={styles.hint}>{hint}</small> : null}
        <SubFieldInputs item={item} onChange={onChange} value={value} />
      </fieldset>
    );
  }

  return (
    <div className={`${styles.lbl} ${kind === 'status' ? styles.full : ''}`}>
      <label htmlFor={id}>{label}</label>
      {kind === 'boolean' ? (
        <Select id={id} onChange={(event) => onChange(event.target.value)} value={value}>
          {BOOLEAN_VALUES.map((option) => (
            <option key={option} value={option}>
              {copy.booleans[option]}
            </option>
          ))}
        </Select>
      ) : kind === 'status' ? (
        <Select
          aria-describedby={hint ? `${id}-hint` : undefined}
          error={issues.length > 0}
          id={id}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        >
          {CANCELABLE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statuses[status]}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          aria-describedby={[hint ? `${id}-hint` : '', issues.length > 0 ? `${id}-issue` : '']
            .filter(Boolean)
            .join(' ')}
          error={issues.length > 0}
          id={id}
          inputMode={kind === 'integer' ? 'numeric' : 'decimal'}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        />
      )}
      {hint ? (
        <small className={styles.hint} id={`${id}-hint`}>
          {hint}
        </small>
      ) : null}
      <IssueList id={`${id}-issue`} issues={issues} />
    </div>
  );
}
