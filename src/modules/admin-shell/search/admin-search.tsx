'use client';

import { useCallback, useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Icon } from '@/shared/ui/icon';
import { OverlayDialog } from '@/shared/ui/overlay/overlay-dialog';

import type { NavEntry } from '../nav/use-admin-nav';
import styles from './admin-search.module.css';
import { AdminSearchPanel } from './admin-search-panel';

const TITLE_ID = 'admin-search-title';
const EXIT_MS = 450;

// The search button of the top bar (design .ax__open) and the sheet that drops from the top. Ctrl+K or Cmd+K opens it.
export function AdminSearch({
  buttonClassName,
  entries,
}: {
  buttonClassName: string | undefined;
  entries: readonly NavEntry[];
}) {
  const [isOpen, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // `code` is the physical key, so the shortcut also works on an Arabic keyboard layout.
      if (event.code !== 'KeyK' || !(event.ctrlKey || event.metaKey)) return;

      event.preventDefault();
      setOpen(true);
    }

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        aria-label={messages.admin.shell.search}
        className={buttonClassName}
        onClick={() => setOpen(true)}
        type="button"
      >
        <Icon name="search" />
      </button>
      <OverlayDialog
        className={styles.dialog ?? ''}
        closeOnBackdrop
        closeOnEscape
        exitDuration={EXIT_MS}
        labelledBy={TITLE_ID}
        onOpenChange={setOpen}
        open={isOpen}
        role="dialog"
      >
        <AdminSearchPanel entries={entries} onClose={close} titleId={TITLE_ID} />
      </OverlayDialog>
    </>
  );
}
