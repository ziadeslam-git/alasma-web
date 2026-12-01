import messages from '@/i18n/messages/ar.json';

import { kindOf, readSubFields } from './setting-rules';

const copy = messages.admin.settings;
const labels: Record<string, string> = copy.labels;
const statuses: Record<string, string> = copy.statuses;
const subFields: Record<string, string> = copy.subFields;

export function labelOfSetting(key: string, fallback: string): string {
  return labels[key] ?? fallback;
}

// A stored value as a person reads it (for the conflict table): a status by its name, a JSON setting as its filled boxes.
export function describeValue(key: string, value: string): string {
  const kind = kindOf(key);

  if (kind === 'status') return statuses[value] ?? value;

  if (kind === 'transfer' || kind === 'contact') {
    const parts = Object.entries(readSubFields(key, value))
      .filter(([, text]) => text !== '')
      .map(([field, text]) => `${subFields[field] ?? field}: ${text}`);

    return parts.length > 0 ? parts.join(' | ') : copy.conflictFields.empty;
  }

  return value === '' ? copy.conflictFields.empty : value;
}
