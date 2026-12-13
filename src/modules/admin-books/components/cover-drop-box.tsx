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

import styles from './book-form.module.css';

const copy = messages.admin.bookForm;
const uploaderCopy = messages.admin.uploader;

const ISSUE_MESSAGES = {
  empty: uploaderCopy.emptyError,
  size: uploaderCopy.sizeError,
  type: uploaderCopy.typeError,
} as const satisfies Record<ImageIssue, string>;

export type CoverDropBoxProps = {
  onPick: (file: File) => void;
  // The cover stored now, shown until a new file is picked.
  currentUrl?: string;
};

// design/AdmBookEdit.dc.html .drop: one dashed box that is the whole click and drop target. The type and size check of
// the shared uploader runs before the file is accepted; the file itself is sent with the form's save, so nothing is
// uploaded here. A picked file (or the stored cover) shows inside the same box.
export function CoverDropBox({ currentUrl, onPick }: CoverDropBoxProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl !== null) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const accept = (file: File | undefined) => {
    if (!file) return;

    const issue = validateImageFile(file);

    if (issue !== null) {
      setError(ISSUE_MESSAGES[issue]);

      return;
    }

    setError(null);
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

  return (
    <>
      <label
        className={styles.drop}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          accept={IMAGE_ACCEPTED_TYPES.join(',')}
          aria-label={copy.fields.cover}
          className={styles.dropInput}
          type="file"
          onChange={handleChange}
        />
        {shown === null ? (
          <>
            <Icon name="plus" size="lg" />
            <b className={styles.dropTitle}>{copy.coverDropTitle}</b>
            <span>{copy.coverDropHint}</span>
          </>
        ) : (
          <>
            {/* A local Blob URL or an already stored image: next/image cannot optimize either. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={uploaderCopy.previewAlt} className={styles.dropPreview} src={shown} />
            <span>{copy.coverReplace}</span>
          </>
        )}
        <UploadOverlay />
      </label>
      {error !== null ? (
        <p className={styles.dropError} role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}
