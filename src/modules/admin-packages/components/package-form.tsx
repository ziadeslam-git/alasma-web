'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { focusFirstInvalid } from '@/shared/ui/admin/form';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Select, Textarea } from '@/shared/ui/input';

import {
  createPackage,
  updatePackage,
  type PackageDetails,
  type PackageSection,
} from '../api/packages-api';
import { useNotify } from '../hooks/use-notify';
import {
  EMPTY_PACKAGE_FORM,
  PACKAGE_TEXT_MAX,
  toFormValues,
  toRequest,
  validatePackage,
  type FormErrors,
  type PackageFormValues,
  type PackageTextField,
} from '../lib/package-form';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage.editor;
const formCopy = messages.admin.form;

// The package fields of the API. Price or price note: an empty price is sent as null so the public page shows the note.
// The UI never computes a price. There is no rowVersion: the last write wins.
export function PackageForm({
  onCancel,
  onSaved,
  pack,
  sections,
}: {
  onCancel: () => void;
  onSaved: (id: number, isNew: boolean) => void;
  pack: PackageDetails | null;
  sections: PackageSection[];
}) {
  const notify = useNotify();
  const [values, setValues] = useState<PackageFormValues>(
    pack ? toFormValues(pack) : EMPTY_PACKAGE_FORM,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setSaving] = useState(false);

  const set = <K extends keyof PackageFormValues>(key: K, value: PackageFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const textError = (field: PackageTextField) => {
    const issue = errors[field];

    if (issue === undefined) return undefined;

    return issue === 'required'
      ? formCopy.required
      : formCopy.maxLength.replace('{max}', String(PACKAGE_TEXT_MAX[field]));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const next = validatePackage(values);

    setErrors(next);

    if (Object.keys(next).length > 0) {
      focusFirstInvalid(form);

      return;
    }

    setSaving(true);

    try {
      const saved = pack
        ? await updatePackage(pack.id, toRequest(values))
        : await createPackage(toRequest(values));

      onSaved(saved.id, pack === null);
    } catch (cause) {
      notify.fail(cause);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={(event) => void submit(event)}>
      <Field error={errors.section ? copy.errors.section : undefined} label={copy.section} required>
        <Select value={values.sectionId} onChange={(event) => set('sectionId', event.target.value)}>
          <option value="" />
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        error={errors.title === 'required' ? copy.errors.title : textError('title')}
        label={copy.title}
        required
      >
        <Input value={values.title} onChange={(event) => set('title', event.target.value)} />
      </Field>
      <Field error={textError('intro')} label={copy.intro} required>
        <Textarea value={values.intro} onChange={(event) => set('intro', event.target.value)} />
      </Field>
      <div className={styles.twoCols}>
        <Field error={textError('badgeText')} label={copy.badge}>
          <Input
            value={values.badgeText}
            onChange={(event) => set('badgeText', event.target.value)}
          />
        </Field>
        <Field error={textError('durationText')} label={copy.duration} required>
          <Input
            value={values.durationText}
            onChange={(event) => set('durationText', event.target.value)}
          />
        </Field>
        <Field error={errors.price ? copy.errors.price : undefined} label={copy.price}>
          <Input
            dir="ltr"
            inputMode="decimal"
            value={values.price}
            onChange={(event) => set('price', event.target.value)}
          />
        </Field>
        <Field
          error={errors.priceOrNote ? copy.errors.priceOrNote : textError('priceNote')}
          hint={copy.priceHint}
          label={copy.priceNote}
        >
          <Input
            value={values.priceNote}
            onChange={(event) => set('priceNote', event.target.value)}
          />
        </Field>
        <Field error={textError('authorBoxTitle')} label={copy.authorBoxTitle} required>
          <Input
            value={values.authorBoxTitle}
            onChange={(event) => set('authorBoxTitle', event.target.value)}
          />
        </Field>
        <Field error={textError('ctaText')} label={copy.cta} required>
          <Input value={values.ctaText} onChange={(event) => set('ctaText', event.target.value)} />
        </Field>
      </div>
      <Field error={textError('authorBoxText')} label={copy.authorBoxText} required>
        <Textarea
          value={values.authorBoxText}
          onChange={(event) => set('authorBoxText', event.target.value)}
        />
      </Field>
      <label className={styles.check}>
        <input
          checked={values.isActive}
          type="checkbox"
          onChange={(event) => set('isActive', event.target.checked)}
        />
        {copy.isActive}
      </label>
      <div className={styles.formActions}>
        <Button variant="outline" onClick={onCancel}>
          {copy.cancel}
        </Button>
        <Button loading={isSaving} type="submit">
          {copy.save}
        </Button>
      </div>
    </form>
  );
}
