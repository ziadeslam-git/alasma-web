'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { saveSection, type PackageSection } from '../api/packages-api';
import { useNotify } from '../hooks/use-notify';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage;

// A section: its name and its duration in months (above zero). A new section goes last; an edited one keeps its order.
// A change of the months is written to the audit log by the API.
export function SectionModal({
  editing,
  onClose,
  onSaved,
}: {
  editing: PackageSection | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const notify = useNotify();
  const [name, setName] = useState(editing?.name ?? '');
  const [months, setMonths] = useState(editing ? String(editing.durationMonths) : '');
  const [isActive, setActive] = useState(editing?.isActive ?? true);
  const [errors, setErrors] = useState<{ months?: string; name?: string }>({});
  const [isSaving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const value = Number(months);
    const next: { months?: string; name?: string } = {};

    if (!name.trim()) next.name = copy.sections.nameError;
    if (!Number.isInteger(value) || value <= 0) next.months = copy.sections.monthsError;

    setErrors(next);

    if (Object.keys(next).length > 0) return;

    setSaving(true);

    try {
      await saveSection(editing?.id ?? null, {
        displayOrder: editing?.displayOrder ?? null,
        durationMonths: value,
        isActive,
        name: name.trim(),
      });
      notify.ok(copy.sections.saved);
      onSaved();
    } catch (cause) {
      notify.fail(cause);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      closeLabel={copy.common.close}
      open
      title={editing ? copy.sections.editTitle : copy.sections.createTitle}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.form} noValidate onSubmit={(event) => void submit(event)}>
        <Field error={errors.name} label={copy.sections.name} required>
          <Input data-autofocus="" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field error={errors.months} label={copy.sections.months} required>
          <Input
            dir="ltr"
            inputMode="numeric"
            value={months}
            onChange={(event) => setMonths(event.target.value)}
          />
        </Field>
        <label className={styles.check}>
          <input
            checked={isActive}
            type="checkbox"
            onChange={(event) => setActive(event.target.checked)}
          />
          {copy.sections.isActive}
        </label>
        <div className={styles.formActions}>
          <Button variant="outline" onClick={onClose}>
            {copy.common.cancel}
          </Button>
          <Button loading={isSaving} type="submit">
            {copy.common.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
