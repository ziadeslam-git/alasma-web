'use client';

import { useMemo } from 'react';

import messages from '@/i18n/messages/ar.json';
import { FormBanner, maxLength, required, useAdminForm } from '@/shared/ui/admin/form';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Textarea } from '@/shared/ui/input';

import {
  createAdminPublisher,
  updateAdminPublisher,
  type AdminPublisher,
} from '../api/publishers-api';
import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;
const publishersCopy = copy.publishers;
const NAME_MAX = 200;
const DESCRIPTION_MAX = 1000;

type PublisherValues = { isOwn: boolean; name: string; shortDescription: string };

export type PublisherFormProps = {
  onCancel: () => void;
  onSaved: () => void;
  editing?: AdminPublisher;
};

// The side card of the publishers screen (no frame: same card as the categories form). A second "own house" is
// refused by the API with 409 publishers_own_taken; the message shows in the banner.
export function PublisherForm({ editing, onCancel, onSaved }: PublisherFormProps) {
  const initialValues = useMemo<PublisherValues>(
    () => ({
      isOwn: editing?.isOwn ?? false,
      name: editing?.name ?? '',
      shortDescription: editing?.shortDescription ?? '',
    }),
    [editing],
  );
  const form = useAdminForm<PublisherValues>({
    initialValues,
    onSubmit: async (values) => {
      const body = {
        isOwn: values.isOwn,
        name: values.name.trim(),
        shortDescription:
          values.shortDescription.trim() === '' ? null : values.shortDescription.trim(),
      };

      if (editing) await updateAdminPublisher(editing.id, body);
      else await createAdminPublisher(body);

      onSaved();
    },
    schema: {
      name: [required<string>(), maxLength(NAME_MAX)],
      shortDescription: [maxLength(DESCRIPTION_MAX)],
    },
  });
  const { errors, setValue, values } = form;

  return (
    <form className={styles.pan} noValidate onSubmit={form.handleSubmit}>
      <h3>{editing ? publishersCopy.formEdit : publishersCopy.formNew}</h3>
      <FormBanner message={form.formError} />
      <div className={styles.side}>
        <Field error={errors.name} label={publishersCopy.name} required>
          <Input value={values.name} onChange={(event) => setValue('name', event.target.value)} />
        </Field>
        <Field error={errors.shortDescription} label={publishersCopy.description}>
          <Textarea
            rows={3}
            value={values.shortDescription}
            onChange={(event) => setValue('shortDescription', event.target.value)}
          />
        </Field>
        <label className={styles.trow}>
          <span>
            <b>{publishersCopy.isOwn}</b>
            <small className={styles.hint}>{publishersCopy.isOwnHint}</small>
          </span>
          <span className={styles.sw}>
            <input
              checked={values.isOwn}
              role="switch"
              type="checkbox"
              onChange={(event) => setValue('isOwn', event.target.checked)}
            />
            <i />
          </span>
        </label>
      </div>
      <p className={styles.note}>{copy.lastWriteWins}</p>
      <div className={styles.cardActions}>
        <button className={styles.addButton} disabled={form.isSubmitting} type="submit">
          {copy.save}
        </button>
        {editing ? (
          <Button onClick={onCancel} variant="outline">
            {publishersCopy.cancelEdit}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
