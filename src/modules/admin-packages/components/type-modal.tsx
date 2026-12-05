'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';

import { saveType, type ManuscriptType } from '../api/packages-api';
import { useNotify } from '../hooks/use-notify';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage;

// A manuscript type: its name and whether authors can pick it. A new type goes last.
export function TypeModal({
  editing,
  onClose,
  onSaved,
}: {
  editing: ManuscriptType | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const notify = useNotify();
  const [name, setName] = useState(editing?.name ?? '');
  const [isActive, setActive] = useState(editing?.isActive ?? true);
  const [error, setError] = useState<string | undefined>();
  const [isSaving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (!name.trim()) {
      setError(copy.types.nameError);

      return;
    }

    setError(undefined);
    setSaving(true);

    try {
      await saveType(editing?.id ?? null, { isActive, name: name.trim() });
      notify.ok(copy.types.saved);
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
      title={editing ? copy.types.editTitle : copy.types.createTitle}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <form className={styles.form} noValidate onSubmit={(event) => void submit(event)}>
        <Field error={error} label={copy.types.name} required>
          <Input data-autofocus="" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <label className={styles.check}>
          <input
            checked={isActive}
            type="checkbox"
            onChange={(event) => setActive(event.target.checked)}
          />
          {copy.types.isActive}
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
