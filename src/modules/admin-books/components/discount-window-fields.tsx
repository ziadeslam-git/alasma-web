'use client';

import messages from '@/i18n/messages/ar.json';
import { DateInput } from '@/shared/ui/admin/form';
import { Field } from '@/shared/ui/field';

import { isWindowInvalid, type DiscountWindow } from '../lib/discount-window';
import styles from './discount-window-fields.module.css';

const copy = messages.admin.bookOps.price;

// The two optional days of a scheduled discount. Empty means no limit on that side. Days are Cairo days: the discount
// starts at the beginning of the first and ends at the end of the last (the hint says so).
export function DiscountWindowFields({
  isDisabled = false,
  onChange,
  value,
}: {
  isDisabled?: boolean;
  onChange: (next: DiscountWindow) => void;
  value: DiscountWindow;
}) {
  return (
    <>
      <Field label={copy.startsAt}>
        <DateInput
          isDisabled={isDisabled}
          mode="date"
          value={value.startsAt}
          onChange={(startsAt) => onChange({ ...value, startsAt })}
        />
      </Field>
      <Field error={isWindowInvalid(value) ? copy.rangeInvalid : undefined} label={copy.endsAt}>
        <DateInput
          isDisabled={isDisabled}
          mode="date"
          value={value.endsAt}
          onChange={(endsAt) => onChange({ ...value, endsAt })}
        />
      </Field>
      <p className={styles.hint}>{copy.windowHint}</p>
    </>
  );
}
