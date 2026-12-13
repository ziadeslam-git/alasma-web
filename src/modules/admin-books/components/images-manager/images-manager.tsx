'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import {
  IMAGE_ACCEPTED_TYPES,
  validateImageFile,
  type ImageIssue,
} from '@/shared/ui/admin/image-uploader';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { UploadSlot } from '@/shared/ui/progress/upload-overlay';
import { Input } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { getAdminBook } from '../../api/admin-book-form-api';
import {
  MAX_ALT_TEXT,
  MAX_BOOK_IMAGES,
  addAdminBookImage,
  removeAdminBookImage,
  reorderAdminBookImages,
  type AdminBookImage,
} from '../../api/admin-book-ops-api';
import { useBookOperation } from '../../hooks/use-book-operation';
import formStyles from '../book-form.module.css';
import styles from '../book-ops.module.css';
import type { CardProps } from '../book-ops-types';

const copy = messages.admin.bookOps.images;
const uploaderCopy = messages.admin.uploader;
const ISSUE_MESSAGES = {
  empty: uploaderCopy.emptyError,
  size: uploaderCopy.sizeError,
  type: uploaderCopy.typeError,
} as const satisfies Record<ImageIssue, string>;

function sorted(images: readonly AdminBookImage[]): AdminBookImage[] {
  return [...images].sort((a, b) => a.displayOrder - b.displayOrder);
}

// The gallery of the book: upload one image at a time (the 9th is stopped here, before the API says 422), reorder by
// sending every image id, delete after a question. Each operation ends by reading the book again, so the page always
// shows what the API holds (and the rowVersion the next save needs). Books.Edit.
export function ImagesManager({ book, disabled, onChanged }: CardProps) {
  const { show } = useToast();
  const operation = useBookOperation();
  const fileInput = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<AdminBookImage | null>(null);
  const images = sorted(book.images ?? []);
  const isFull = images.length >= MAX_BOOK_IMAGES;
  const isLocked = disabled || operation.isPending;

  async function finish(message: string) {
    onChanged(await getAdminBook(book.id));
    show(message, { closeLabel: messages.admin.toastClose, kind: 'success' });
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file) return;

    const issue = validateImageFile(file);

    setFileError(issue === null ? null : ISSUE_MESSAGES[issue]);

    if (issue !== null || isFull) return;

    const didUpload = await operation.run(async () => {
      await addAdminBookImage(book.id, file, alt);
      await finish(copy.uploaded);

      return true;
    });

    if (didUpload) setAlt('');
  }

  async function move(index: number, step: -1 | 1) {
    const ids = images.map((image) => image.id);
    const target = index + step;
    const moved = ids[index];
    const other = ids[target];

    if (moved === undefined || other === undefined) return;

    ids[index] = other;
    ids[target] = moved;

    await operation.run(async () => {
      await reorderAdminBookImages(book.id, ids);
      await finish(copy.reordered);
    });
  }

  async function remove() {
    if (!removing) return;

    const target = removing;

    setRemoving(null);
    await operation.run(async () => {
      await removeAdminBookImage(book.id, target.id);
      await finish(copy.removed);
    });
  }

  return (
    <div className={`${formStyles.pan} ${formStyles.panT0}`}>
      <h3>
        {copy.title}
        <span className={styles.counter}>
          {copy.counter
            .replace('{count}', String(images.length))
            .replace('{max}', String(MAX_BOOK_IMAGES))}
        </span>
      </h3>
      {images.length === 0 ? <p className={styles.empty}>{copy.empty}</p> : null}
      <ul className={styles.gallery}>
        {images.map((image, index) => (
          <li key={image.id} className={styles.shot}>
            {/* A stored Cloudinary image: next/image would add nothing here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={image.altText || copy.imageAlt.replace('{n}', String(index + 1))}
              src={image.imageUrl}
            />
            <div className={styles.shotBar}>
              {index === 0 ? <span className={styles.chipx}>{copy.primary}</span> : null}
              <span>
                <button
                  aria-label={`${copy.moveEarlier} ${index + 1}`}
                  disabled={isLocked || index === 0}
                  type="button"
                  onClick={() => void move(index, -1)}
                >
                  <Icon name="chev-r" size="sm" />
                </button>
                <button
                  aria-label={`${copy.moveLater} ${index + 1}`}
                  disabled={isLocked || index === images.length - 1}
                  type="button"
                  onClick={() => void move(index, 1)}
                >
                  <Icon name="chev-l" size="sm" />
                </button>
                <button
                  aria-label={`${copy.remove} ${index + 1}`}
                  disabled={isLocked}
                  type="button"
                  onClick={() => setRemoving(image)}
                >
                  <Icon name="trash" size="sm" />
                </button>
              </span>
            </div>
          </li>
        ))}
      </ul>
      {isFull ? (
        <p className={styles.lockHint} role="status">
          {copy.limit.replace('{max}', String(MAX_BOOK_IMAGES))}
        </p>
      ) : (
        <div className={styles.uploadRow}>
          <UploadSlot />
          <Field label={copy.altLabel}>
            <Input
              disabled={isLocked}
              maxLength={MAX_ALT_TEXT}
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault();
              }}
            />
          </Field>
          <input
            ref={fileInput}
            accept={IMAGE_ACCEPTED_TYPES.join(',')}
            aria-label={copy.add}
            className={styles.fileInput}
            disabled={isLocked}
            tabIndex={-1}
            type="file"
            onChange={(event) => void upload(event)}
          />
          <div className={styles.cardActions}>
            <Button
              disabled={isLocked}
              size="sm"
              type="button"
              variant="outline"
              leadingIcon="plus"
              onClick={() => fileInput.current?.click()}
            >
              {copy.add}
            </Button>
          </div>
        </div>
      )}
      {fileError ? (
        <p className={styles.opError} role="alert">
          {fileError}
        </p>
      ) : null}
      {operation.error ? (
        <p className={styles.opError} role="alert">
          {operation.error}
        </p>
      ) : null}
      {disabled && !book.isDeleted ? (
        <p className={styles.lockHint}>{messages.admin.bookOps.dirtyHint}</p>
      ) : null}
      <ConfirmDialog
        confirmLabel={copy.removeConfirm}
        description={copy.removeBody}
        open={removing !== null}
        title={copy.removeTitle}
        tone="danger"
        onConfirm={remove}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
      />
    </div>
  );
}
