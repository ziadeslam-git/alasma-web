'use client';

import { useEffect, useId, useState, type ChangeEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import {
  validateImageFile,
  IMAGE_ACCEPTED_TYPES,
  type ImageIssue,
} from '@/shared/ui/admin/image-uploader';

import styles from './bundles.module.css';

const copy = messages.admin.bundles;
const uploaderCopy = messages.admin.uploader;

const ISSUE_MESSAGES = {
  empty: uploaderCopy.emptyError,
  size: uploaderCopy.sizeError,
  type: uploaderCopy.typeError,
} as const satisfies Record<ImageIssue, string>;

export type ImageFieldProps = {
  isRemoved: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
  currentUrl?: string;
};

// One image that travels with the form's save (nothing is uploaded here). The type and size check of the shared
// uploader runs before a file is accepted. The stored image shows until another is picked; "remove" asks the PUT to
// drop it.
export function ImageField({ currentUrl, isRemoved, onPick, onRemove }: ImageFieldProps) {
  const inputId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl !== null) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const issue = validateImageFile(file);

    if (issue) {
      setError(ISSUE_MESSAGES[issue]);

      return;
    }

    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
    onPick(file);
  };

  const shown = previewUrl ?? currentUrl;

  return (
    <div className={styles.imageField}>
      <label className={styles.drop} htmlFor={inputId}>
        <input
          accept={IMAGE_ACCEPTED_TYPES.join(',')}
          className={styles.dropInput}
          id={inputId}
          type="file"
          onChange={handleChange}
        />
        <span className={styles.dropTitle}>{copy.fields.image}</span>
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" className={styles.dropPreview} src={shown} />
        ) : null}
        <span className={styles.hint}>{shown ? copy.image.replace : copy.image.drop}</span>
      </label>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {currentUrl && previewUrl === null && !isRemoved ? (
        <button className={styles.softButton} type="button" onClick={onRemove}>
          {copy.image.remove}
        </button>
      ) : null}
      {isRemoved ? <p className={styles.hint}>{copy.image.willRemove}</p> : null}
    </div>
  );
}
