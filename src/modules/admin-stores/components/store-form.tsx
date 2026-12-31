'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import { createAdminStore, updateAdminStore, type AdminStore } from '../api/stores-admin-api';
import {
  buildStoreRequest,
  EMPTY_STORE_FORM,
  toStoreFormValues,
  type StoreFormErrors,
  type StoreFormValues,
} from '../lib/store-form';
import styles from './stores.module.css';

const copy = messages.admin.storesPage;

// The id the page's «نقطة جديدة» button moves the focus to.
export const STORE_NAME_FIELD_ID = 'store-name';

export type StoreFormProps = {
  // The point being edited, or null for a new one. The page re-keys the form when this changes.
  editing: AdminStore | null;
  onCancelEdit: () => void;
  onSaved: (kind: 'created' | 'updated') => void;
};

// The «نقطة جديدة» panel of design/AdmStores.dc.html: name, city, phone, address, map link. The contract adds the
// two coordinates (what puts the pin on the map), opening hours, the order and the visibility.
export function StoreForm({ editing, onCancelEdit, onSaved }: StoreFormProps) {
  const [values, setValues] = useState<StoreFormValues>(
    editing ? toStoreFormValues(editing) : EMPTY_STORE_FORM,
  );
  const [errors, setErrors] = useState<StoreFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const set = (key: keyof StoreFormValues) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const built = buildStoreRequest(values, copy.errors);

    setErrors(built.errors ?? {});
    if (!built.body) return;

    setSubmitting(true);

    try {
      if (editing) await updateAdminStore(editing.id, built.body);
      else await createAdminStore(built.body);

      onSaved(editing ? 'updated' : 'created');
    } catch (cause) {
      setFormError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.panel} noValidate onSubmit={(event) => void submit(event)}>
      <h2>{editing ? copy.editTitle : copy.formTitle}</h2>
      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field error={errors.name} id={STORE_NAME_FIELD_ID} label={copy.fields.name} required>
            <Input value={values.name} onChange={set('name')} />
          </Field>
        </div>
        <Field error={errors.city} label={copy.fields.city} required>
          <Input value={values.city} onChange={set('city')} />
        </Field>
        <Field label={copy.fields.phone}>
          <Input dir="ltr" value={values.phone} onChange={set('phone')} />
        </Field>
        <div className={styles.full}>
          <Field error={errors.address} label={copy.fields.address} required>
            <Input value={values.address} onChange={set('address')} />
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={errors.directionsUrl} label={copy.fields.directionsUrl}>
            <Input
              dir="ltr"
              placeholder="https://…"
              value={values.directionsUrl}
              onChange={set('directionsUrl')}
            />
          </Field>
        </div>
        <Field error={errors.coordinates} label={copy.fields.latitude}>
          <Input dir="ltr" inputMode="decimal" value={values.latitude} onChange={set('latitude')} />
        </Field>
        <Field label={copy.fields.longitude}>
          <Input
            dir="ltr"
            inputMode="decimal"
            value={values.longitude}
            onChange={set('longitude')}
          />
        </Field>
        <div className={styles.full}>
          <Field label={copy.fields.openingHours}>
            <Input value={values.openingHours} onChange={set('openingHours')} />
          </Field>
        </div>
        <Field error={errors.sortOrder} label={copy.fields.sortOrder}>
          <Input
            dir="ltr"
            inputMode="numeric"
            value={values.sortOrder}
            onChange={set('sortOrder')}
          />
        </Field>
        <label className={`${styles.checkRow} ${styles.full}`}>
          <input
            checked={values.isVisible}
            className={styles.checkbox}
            type="checkbox"
            onChange={(event) =>
              setValues((current) => ({ ...current, isVisible: event.target.checked }))
            }
          />
          {copy.fields.visible}
        </label>
      </div>
      <div className={styles.formActions}>
        <button className={styles.addButton} disabled={isSubmitting} type="submit">
          <SaveIcon isBusy={isSubmitting} />
          {copy.submit}
        </button>
        {editing ? (
          <button className={styles.ghostButton} type="button" onClick={onCancelEdit}>
            {copy.cancelEdit}
          </button>
        ) : null}
      </div>
    </form>
  );
}
