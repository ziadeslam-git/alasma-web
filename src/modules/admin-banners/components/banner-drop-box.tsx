'use client';

import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import {
  IMAGE_ACCEPTED_TYPES,
  validateImageFile,
  type ImageIssue,
} from '@/shared/ui/admin/image-uploader';
import { Icon } from '@/shared/ui/icon';
import { UploadOverlay } from '@/shared/ui/progress/upload-overlay';

import styles from './banners.module.css';

const copy = messages.admin.bannersPage;
const uploaderCopy = messages.admin.uploader;

const ISSUE_MESSAGES = {
  empty: uploaderCopy.emptyError,
  size: uploaderCopy.sizeError,
  type: uploaderCopy.typeError,
} as const satisfies Record<ImageIssue, string>;

export type BannerDropBoxProps = {
  onPick: (file: File) => void;
  // The image stored now, shown until a new file is picked.
  currentUrl?: string;
  error?: string;
};

// design/AdmBanners.dc.html .drop: one dashed box that is the whole click and drop target. The type and size check of
// the shared uploader runs first; the file itself goes with the form's save, so nothing is uploaded here.
export function BannerDropBox({ currentUrl, error, onPick }: BannerDropBoxProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl !== null) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const accept = (file: File | undefined) => {
    if (!file) return;

    const issue = validateImageFile(file);

    if (issue !== null) {
      setPickError(ISSUE_MESSAGES[issue]);

      return;
    }

    setPickError(null);
    setPreviewUrl(URL.createObjectURL(file));
    onPick(file);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    accept(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    accept(event.dataTransfer.files[0]);
  };

  const shown = previewUrl ?? currentUrl ?? null;
  const shownError = pickError ?? error ?? null;

  return (
    <>
      <label
        className={styles.drop}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          accept={IMAGE_ACCEPTED_TYPES.join(',')}
          aria-label={copy.fields.image}
          className={styles.dropInput}
          type="file"
          onChange={handleChange}
        />
        {shown === null ? (
          <>
            <Icon name="plus" size="lg" />
            <b className={styles.dropTitle}>{copy.dropTitle}</b>
            <span>{copy.dropHint}</span>
          </>
        ) : (
          <>
            {/* A local Blob URL or an already stored image: next/image cannot optimize either. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={uploaderCopy.previewAlt} className={styles.dropPreview} src={shown} />
            <span>{copy.dropReplace}</span>
          </>
        )}
        <UploadOverlay />
      </label>
      {shownError !== null ? (
        <p className={styles.error} role="alert">
          {shownError}
        </p>
      ) : null}
    </>
  );
}
