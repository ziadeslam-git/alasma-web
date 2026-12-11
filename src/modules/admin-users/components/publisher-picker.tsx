'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { MultiSelect } from '@/shared/ui/admin/form';

import { listLinkablePublishers, type PublisherOption } from '../api/publisher-staff-api';
import styles from './users.module.css';

const copy = messages.admin.teamPage.publishers.picker;
// The contract takes 1 to 50 distinct publishers.
export const MAX_PUBLISHERS = 50;

// The publishers a staff member is linked to: every external publisher of GET /admin/publishers/options in the
// searchable multi-select (the house publisher is not offered). A failed read says so and offers a retry.
export function PublisherPicker({
  id,
  onChange,
  value,
}: {
  id?: string;
  onChange: (ids: string[]) => void;
  value: readonly string[];
}) {
  const [options, setOptions] = useState<PublisherOption[] | null>(null);
  const [round, setRound] = useState(0);
  const [isFailed, setFailed] = useState(false);

  useEffect(() => {
    let isActive = true;

    listLinkablePublishers()
      .then((list) => {
        if (!isActive) return;

        setOptions(list);
        setFailed(false);
      })
      .catch(() => isActive && setFailed(true));

    return () => {
      isActive = false;
    };
  }, [round]);

  if (isFailed) {
    return (
      <p className={styles.formError} role="alert">
        {copy.loadFailed}{' '}
        <button className={styles.linkButton} type="button" onClick={() => setRound((n) => n + 1)}>
          {messages.admin.table.retry}
        </button>
      </p>
    );
  }

  if (options === null) {
    return (
      <p className={styles.panelNote} role="status">
        {copy.loading}
      </p>
    );
  }

  return (
    <MultiSelect
      id={id}
      maxSelected={MAX_PUBLISHERS}
      options={options.map((option) => ({ label: option.name, value: String(option.id) }))}
      value={value}
      onChange={onChange}
    />
  );
}
