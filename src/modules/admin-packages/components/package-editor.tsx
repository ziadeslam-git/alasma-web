'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Modal } from '@/shared/ui/modal';

import { getPackage, type PackageSection } from '../api/packages-api';
import { useLoad } from '../hooks/use-load';
import { useNotify } from '../hooks/use-notify';
import { PackageForm } from './package-form';
import { PackageItems } from './package-items';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage;

// Create or edit one package. The items need a saved package, so after the first save the same dialog switches to editing
// the new package and shows the three item lists.
export function PackageEditor({
  onChanged,
  onClose,
  packageId,
  sections,
}: {
  onChanged: () => void;
  onClose: () => void;
  packageId: number | null;
  sections: PackageSection[];
}) {
  const notify = useNotify();
  const [currentId, setCurrentId] = useState(packageId);
  const [reloadCount, setReloadCount] = useState(0);
  const details = useLoad(
    () => (currentId === null ? Promise.resolve(null) : getPackage(currentId)),
    `${currentId ?? 'new'}|${reloadCount}`,
  );
  // Only the first read hides the form; a reload after an item change keeps what the owner typed.
  const isFirstLoad = details.isLoading && details.data === null;
  const reloadDetails = () => {
    setReloadCount((count) => count + 1);
    onChanged();
  };

  return (
    <Modal
      closeLabel={copy.editor.close}
      open
      size="lg"
      title={currentId === null ? copy.editor.createTitle : copy.editor.editTitle}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {isFirstLoad ? (
        <p className={styles.note} role="status">
          {copy.common.loading}
        </p>
      ) : null}
      {details.error ? (
        <div className={styles.note} role="alert">
          <p>{getAdminErrorMessage(details.error.messageKey)}</p>
          <Button variant="outline" onClick={() => setReloadCount((count) => count + 1)}>
            {copy.common.retry}
          </Button>
        </div>
      ) : null}
      {!isFirstLoad && !details.error ? (
        <div className={styles.editor}>
          <PackageForm
            key={currentId ?? 'new'}
            pack={details.data}
            sections={sections}
            onCancel={onClose}
            onSaved={(id, isNew) => {
              notify.ok(isNew ? copy.created : copy.saved);
              // A new package stays open: its items can only be added once it exists.
              if (isNew) {
                setCurrentId(id);
                reloadDetails();

                return;
              }

              onChanged();
              onClose();
            }}
          />
          {currentId !== null && details.data ? (
            <PackageItems
              items={details.data.items}
              packageId={currentId}
              onChanged={reloadDetails}
            />
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}
