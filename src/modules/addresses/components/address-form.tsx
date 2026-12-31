'use client';

import { useState, type FormEvent } from 'react';
import messages from '@/i18n/messages/ar.json';
import { UnconfirmedEmailBanner } from '@/modules/account';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { formatMoney, formatNumber, isEgyptianMobile, toLatinDigits } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Input, Select } from '@/shared/ui/input';
import type { Address, AddressInput, ShippingZone } from '../api/addresses';
import styles from './addresses.module.css';

type FormKey = 'recipientName' | 'phone' | 'city' | 'addressLine' | 'landmark';
const formKeys: readonly FormKey[] = ['recipientName', 'phone', 'city', 'addressLine', 'landmark'];

export function AddressForm({
  address,
  zones,
  onSave,
  onCancel,
}: {
  address?: Address | undefined;
  zones: readonly ShippingZone[];
  onSave: (input: AddressInput) => Promise<void>;
  onCancel: () => void;
}) {
  const text = messages.addresses;
  const [values, setValues] = useState({
    recipientName: address?.recipientName ?? '',
    phone: address?.phone ?? '',
    city: address?.city ?? '',
    addressLine: address?.addressLine ?? '',
    landmark: address?.landmark ?? '',
    shippingZoneId: String(address?.shippingZoneId ?? ''),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [isEmailUnconfirmed, setEmailUnconfirmed] = useState(false);
  const zone = zones.find((item) => String(item.id) === values.shippingZoneId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    for (const field of ['recipientName', 'phone', 'city', 'addressLine'] as const)
      if (!values[field].trim()) next[field] = text.required;
    if (values.phone.trim() && !isEgyptianMobile(values.phone)) next.phone = text.invalidPhone;
    if (!zone) next.shippingZoneId = text.chooseZoneFirst;
    setErrors(next);
    if (Object.keys(next).length || !zone) return;
    setBusy(true);
    setError('');
    setEmailUnconfirmed(false);
    try {
      await onSave({
        ...values,
        shippingZoneId: zone.id,
        landmark: values.landmark.trim() || null,
      });
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        caught.status === 403 &&
        caught.code === 'email_not_confirmed'
      ) {
        setEmailUnconfirmed(true);
        return;
      }
      if (caught instanceof ApiError && (caught.status === 400 || caught.status === 422)) {
        const fields: Record<string, string> = {};
        for (const key of Object.keys(caught.errors)) {
          const match = [...formKeys, 'shippingZoneId'].find(
            (item) => item.toLowerCase() === key.toLowerCase(),
          );
          if (match) fields[match] = match === 'phone' ? text.invalidPhone : text.invalid;
        }
        setErrors(fields);
      }
      setError(
        caught instanceof ApiError ? getApiErrorMessage(caught) : messages.apiErrors.generic,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className={styles.form} noValidate>
      {formKeys.map((field) => (
        <label key={field}>
          {text[field]}
          <Input
            value={values[field]}
            onChange={(event) =>
              setValues({
                ...values,
                [field]: field === 'phone' ? toLatinDigits(event.target.value) : event.target.value,
              })
            }
            aria-invalid={Boolean(errors[field])}
            aria-describedby={errors[field] ? `address-error-${field}` : undefined}
          />
          {errors[field] ? (
            <span className={styles.fieldError} id={`address-error-${field}`}>
              {errors[field]}
            </span>
          ) : null}
        </label>
      ))}
      <label>
        {text.shippingZoneId}
        <Select
          value={values.shippingZoneId}
          onChange={(event) => setValues({ ...values, shippingZoneId: event.target.value })}
          aria-invalid={Boolean(errors.shippingZoneId)}
          aria-describedby={errors.shippingZoneId ? 'address-error-zone' : undefined}
        >
          <option value="">{text.chooseZone}</option>
          {zones.map((item) => (
            <option key={item.id} value={item.id}>
              {item.nameAr}
            </option>
          ))}
        </Select>
        {errors.shippingZoneId ? (
          <span className={styles.fieldError} id="address-error-zone">
            {errors.shippingZoneId}
          </span>
        ) : null}
      </label>
      {zone ? (
        <div className={styles.zoneInfo}>
          <p>
            {text.shippingPrice}: {formatMoney(zone.shippingPrice)}
          </p>
          {zone.freeShippingThreshold !== null ? (
            <p>
              {text.freeShippingThreshold}: {formatMoney(zone.freeShippingThreshold)}
            </p>
          ) : null}
          {zone.estimatedDays !== null ? (
            <p>
              {text.estimatedDays}: {formatNumber(zone.estimatedDays)}
            </p>
          ) : null}
        </div>
      ) : null}
      {isEmailUnconfirmed ? <UnconfirmedEmailBanner /> : null}
      {error ? (
        <p className={styles.alert} role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button disabled={isBusy} type="submit">
          {text.save}
        </Button>
        <Button disabled={isBusy} onClick={onCancel} variant="soft">
          {text.cancel}
        </Button>
      </div>
    </form>
  );
}
