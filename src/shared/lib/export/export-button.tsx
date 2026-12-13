'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

type Props = { className: string | undefined; label: string; run: () => Promise<void> };

// The frames' "تصدير" button: busy while the pages are fetched, a toast when a request fails.
export function ExportButton({ className, label, run }: Props) {
  const { show } = useToast();
  const [isBusy, setBusy] = useState(false);

  async function start() {
    setBusy(true);

    try {
      await run();
    } catch {
      show(messages.admin.csv.failed, { closeLabel: messages.admin.toastClose, kind: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      aria-busy={isBusy}
      className={className}
      disabled={isBusy}
      onClick={() => void start()}
      type="button"
    >
      <Icon name="list" size="sm" />
      {label}
    </button>
  );
}
