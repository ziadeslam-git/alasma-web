'use client';

import { useMemo, useRef } from 'react';

import messages from '@/i18n/messages/ar.json';
import { FormBanner, maxLength, required, useAdminForm } from '@/shared/ui/admin/form';
import { StickySaveBar, UnsavedChangesGuard } from '@/shared/ui/admin/sticky-save-bar';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input, Textarea } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import {
  createAdminAuthor,
  setAdminAuthorPhoto,
  updateAdminAuthor,
  type AdminAuthorDetails,
} from '../api/authors-api';
import {
  EMPTY_AUTHOR_VALUES,
  NAME_MAX,
  parseUserId,
  toAuthorBody,
  toAuthorValues,
  type AuthorFormValues,
} from '../lib/author-form';
import { AuthorPhotoCard } from './author-photo-card';
import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;
const authorsCopy = copy.authors;

export type AuthorFormProps = {
  onPhotoChanged: (author: AdminAuthorDetails) => void;
  onSaved: (author: AdminAuthorDetails) => void;
  author?: AdminAuthorDetails;
};

function Switch({
  checked,
  hint,
  label,
  onChange,
}: {
  checked: boolean;
  hint?: string;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className={styles.trow}>
      <span>
        <b>{label}</b>
        {hint ? <small className={styles.hint}>{hint}</small> : null}
      </span>
      <span className={styles.sw}>
        <input
          checked={checked}
          role="switch"
          type="checkbox"
          onChange={(event) => onChange(event.target.checked)}
        />
        <i />
      </span>
    </label>
  );
}

// design/AdmAuthorEdit.dc.html: the data card (name, short bio, bio, links, account) and the side column (photo,
// publishing switches). Create posts JSON; edit puts JSON. There is no rowVersion on authors: the last write wins.
export function AuthorForm({ author, onPhotoChanged, onSaved }: AuthorFormProps) {
  const isEdit = author !== undefined;
  const initialValues = useMemo(
    () => (author ? toAuthorValues(author) : EMPTY_AUTHOR_VALUES),
    [author],
  );
  const schema = useMemo(
    () => ({
      name: [required<string>(), maxLength(NAME_MAX)],
      userId: [
        (value: string) =>
          value.trim() === '' || parseUserId(value) !== null ? null : authorsCopy.userIdInvalid,
      ],
    }),
    [],
  );

  const pendingPhoto = useRef<File | null>(null);
  const { show } = useToast();
  // The author is saved even when the photo upload fails: it can be picked again on the edit screen.
  const create = async (body: Parameters<typeof createAdminAuthor>[0]) => {
    const created = await createAdminAuthor(body);
    const photo = pendingPhoto.current;

    if (!photo) return created;

    try {
      return await setAdminAuthorPhoto(created.id, photo);
    } catch {
      show(authorsCopy.photoFailed, { closeLabel: messages.admin.toastClose, kind: 'error' });

      return created;
    }
  };
  const form = useAdminForm<AuthorFormValues>({
    initialValues,
    onSubmit: async (values) => {
      const body = toAuthorBody(values, author?.userId ?? null);

      onSaved(isEdit && author ? await updateAdminAuthor(author.id, body) : await create(body));
    },
    schema,
  });
  const { errors, setValue, values } = form;
  const text = (key: keyof AuthorFormValues) => ({
    onChange: (event: { target: { value: string } }) => setValue(key, event.target.value as never),
    value: values[key] as string,
  });
  const title = author
    ? authorsCopy.editTitle.replace('{name}', author.name)
    : authorsCopy.createTitle;

  return (
    <form noValidate onSubmit={form.handleSubmit}>
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{title}</h1>
          {isEdit ? null : <p className={styles.subtitle}>{authorsCopy.subtitle}</p>}
        </div>
        <div className={styles.actionsRow}>
          <button className={styles.addButton} disabled={form.isSubmitting} type="submit">
            <Icon name="check" size="sm" />
            {copy.save}
          </button>
        </div>
      </header>
      <div className={styles.banner}>
        <FormBanner message={form.formError} />
      </div>
      <div className={styles.two}>
        <div className={styles.pan}>
          <h3>{authorsCopy.data}</h3>
          <div className={styles.fg}>
            <Field error={errors.name} label={authorsCopy.name} required>
              <Input {...text('name')} />
            </Field>
            <Field error={errors.shortBio} label={authorsCopy.shortBio}>
              <Input {...text('shortBio')} />
            </Field>
            <div className={styles.full}>
              <Field error={errors.fullBio} label={authorsCopy.fullBio}>
                <Textarea rows={5} {...text('fullBio')} />
              </Field>
            </div>
            <Field
              error={errors.socialLinks}
              hint={authorsCopy.socialLinksHint}
              label={authorsCopy.socialLinks}
            >
              <Input dir="ltr" {...text('socialLinks')} />
            </Field>
          </div>
        </div>
        <div className={styles.side}>
          <AuthorPhotoCard
            authorId={author?.id ?? null}
            currentUrl={author?.photoUrl ?? null}
            onPicked={(file) => {
              pendingPhoto.current = file;
            }}
            onUploaded={onPhotoChanged}
          />
          <div className={`${styles.pan} ${styles.panT0}`}>
            <h3>{authorsCopy.link}</h3>
            <Field error={errors.userId} label={authorsCopy.userId}>
              <Input dir="ltr" inputMode="numeric" {...text('userId')} />
            </Field>
            <p className={styles.infon}>
              <Icon name="help" size="sm" />
              <span>{authorsCopy.userIdHint}</span>
            </p>
          </div>
          <div className={`${styles.pan} ${styles.panT0}`}>
            <h3>{authorsCopy.publish}</h3>
            <Switch
              checked={values.hasPage}
              hint={authorsCopy.hasPageHint}
              label={authorsCopy.hasPage}
              onChange={(value) => setValue('hasPage', value)}
            />
            <Switch
              checked={values.isHouseAuthor}
              hint={authorsCopy.isHouseHint}
              label={authorsCopy.isHouse}
              onChange={(value) => setValue('isHouseAuthor', value)}
            />
          </div>
        </div>
      </div>
      <StickySaveBar
        isDirty={form.isDirty}
        isSaving={form.isSubmitting}
        onRevert={form.reset}
        onSave={() => void form.handleSubmit()}
      />
      <UnsavedChangesGuard isDirty={form.isDirty} />
    </form>
  );
}
