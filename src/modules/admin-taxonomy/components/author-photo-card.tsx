'use client';

import { useEffect, useState, type ChangeEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import {
  IMAGE_ACCEPTED_TYPES,
  validateImageFile,
  type ImageIssue,
} from '@/shared/ui/admin/image-uploader';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { setAdminAuthorPhoto, type AdminAuthorDetails } from '../api/authors-api';
import { useOperation } from '../hooks/use-operation';
import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy.authors;
const uploaderCopy = messages.admin.uploader;

const ISSUE_MESSAGES = {
  empty: uploaderCopy.emptyError,
  size: uploaderCopy.sizeError,
  type: uploaderCopy.typeError,
} as const satisfies Record<ImageIssue, string>;

export type AuthorPhotoCardProps = {
  // Null while the author is not created yet: the photo has its own endpoint, which needs the id.
  authorId: number | null;
  currentUrl: string | null;
  onUploaded: (author: AdminAuthorDetails) => void;
};

// design/AdmAuthorEdit.dc.html .drop. The photo is its own call (POST .../photo), made as soon as a file is picked and
// checked; the data form is saved separately.
export function AuthorPhotoCard({ authorId, currentUrl, onUploaded }: AuthorPhotoCardProps) {
  const { show } = useToast();
  const upload = useOperation();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [issue, setIssue] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl !== null) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file || authorId === null) return;

    const found = validateImageFile(file);

    if (found !== null) {
      setIssue(ISSUE_MESSAGES[found]);

      return;
    }

    setIssue(null);

    const saved = await upload.run(() => setAdminAuthorPhoto(authorId, file));

    if (!saved) return;

    setPreviewUrl(URL.createObjectURL(file));
    show(copy.photoSaved, { closeLabel: messages.admin.toastClose, kind: 'success' });
    onUploaded(saved);
  };

  const shown = previewUrl ?? currentUrl;

  return (
    <div className={styles.pan}>
      <h3>{copy.photo}</h3>
      {authorId === null ? (
        <p className={styles.hint}>{copy.photoAfterCreate}</p>
      ) : (
        <label className={styles.drop} aria-busy={upload.isPending}>
          <input
            accept={IMAGE_ACCEPTED_TYPES.join(',')}
            aria-label={copy.photo}
            className={styles.dropInput}
            disabled={upload.isPending}
            type="file"
            onChange={pick}
          />
          {shown === null ? (
            <>
              <Icon name="plus" size="lg" />
              <b className={styles.dropTitle}>{copy.photoDropTitle}</b>
              <span>{copy.photoDropHint}</span>
            </>
          ) : (
            <>
              {/* A local Blob URL or an already stored image: next/image cannot optimize either. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={uploaderCopy.previewAlt} className={styles.dropPreview} src={shown} />
              <span>{copy.photoDropTitle}</span>
            </>
          )}
        </label>
      )}
      {issue !== null || upload.error !== null ? (
        <p className={styles.error} role="alert">
          {issue ?? upload.error}
        </p>
      ) : null}
    </div>
  );
}
