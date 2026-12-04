'use client';

import { useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';
import { FeatureGate } from '@/shared/ui/soon';

import { createAdminBanner, updateAdminBanner, type AdminBanner } from '../api/banners-api';
import { buildBannerForm, isBannerLinkShape, toDateInputValue } from '../lib/banner-form';
import { BannerDropBox } from './banner-drop-box';
import styles from './banners.module.css';

const copy = messages.admin.bannersPage;

// The id the page's «بانر جديد» button moves the focus to.
export const TITLE_FIELD_ID = 'banner-title';

export type BannerFormProps = {
  // The banner being edited, or null for a new one. The page re-keys the form when this changes.
  editing: AdminBanner | null;
  onCancelEdit: () => void;
  onSaved: (kind: 'created' | 'updated') => void;
};

type Errors = { image?: string; link?: string; to?: string };

// The «بانر جديد» panel of design/AdmBanners.dc.html: the image box, title, link and the two dates. The frame's
// «نص الزر» is shown dimmed and inert (the API has no such field). The visibility box is the API's `isActive` (the frame has no way
// to hide a banner without dates).
export function BannerForm({ editing, onCancelEdit, onSaved }: BannerFormProps) {
  const [image, setImage] = useState<File | null>(null);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [link, setLink] = useState(editing?.linkUrl ?? '');
  const [from, setFrom] = useState(toDateInputValue(editing?.startsAt ?? null));
  const [to, setTo] = useState(toDateInputValue(editing?.endsAt ?? null));
  const [isActive, setActive] = useState(editing?.isActive ?? true);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const next: Errors = {};

    if (!editing && !image) next.image = copy.errors.image;
    if (!isBannerLinkShape(link)) next.link = copy.errors.link;
    if (from && to && to < from) next.to = copy.errors.dates;

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) return;

    setSubmitting(true);

    try {
      const form = buildBannerForm(
        { from, image, isActive, link, title, to },
        editing ?? undefined,
      );

      if (editing) await updateAdminBanner(editing.id, form);
      else await createAdminBanner(form);

      onSaved(editing ? 'updated' : 'created');
    } catch (cause) {
      setFormError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.panel} noValidate onSubmit={(event) => void submit(event)}>
      <h2>{editing ? copy.editTitle : copy.formTitle}</h2>
      {formError ? (
        <p className={styles.error} role="alert">
          {formError}
        </p>
      ) : null}
      <BannerDropBox currentUrl={editing?.imageUrl} error={errors.image} onPick={setImage} />
      <div className={`${styles.fg} ${styles.fgGap}`}>
        <Field id={TITLE_FIELD_ID} label={copy.fields.title}>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <FeatureGate badge="inline" feature="banner-button-text" label={messages.site.soon}>
          <Field label={copy.fields.buttonText}>
            <Input defaultValue="" />
          </Field>
        </FeatureGate>
        <div className={styles.full}>
          <Field error={errors.link} label={copy.fields.link}>
            <Input dir="ltr" value={link} onChange={(event) => setLink(event.target.value)} />
          </Field>
        </div>
        <Field label={copy.fields.from}>
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </Field>
        <Field error={errors.to} label={copy.fields.to}>
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </Field>
        <label className={`${styles.checkRow} ${styles.full}`}>
          <input
            checked={isActive}
            className={styles.checkbox}
            type="checkbox"
            onChange={(event) => setActive(event.target.checked)}
          />
          {copy.fields.visible}
        </label>
      </div>
      <div className={styles.formActions}>
        <button className={styles.addButton} disabled={isSubmitting} type="submit">
          <Icon name="check" size="sm" />
          {copy.submit}
        </button>
        {editing ? (
          <button className={styles.ghostButton} type="button" onClick={onCancelEdit}>
            {copy.cancelEdit}
          </button>
        ) : null}
      </div>
    </form>
  );
}
