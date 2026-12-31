'use client';

import { useEffect, useState, type FormEvent } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { focusFirstInvalid } from '@/shared/ui/admin/form';
import { Field } from '@/shared/ui/field';
import { Input, Select, Textarea } from '@/shared/ui/input';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import {
  createAdminEvent,
  EVENT_DETAILS_MAX,
  getAdminEvent,
  updateAdminEvent,
  type AdminEvent,
  type AdminEventDetails,
} from '../api/events-api';
import { buildEventForm, toDateInputValue } from '../lib/event-form';
import styles from './events.module.css';

const copy = messages.admin.eventsPage;

// The id the page's «إضافة» button moves the focus to.
export const TITLE_FIELD_ID = 'event-title';

export type EventFormProps = {
  // The event being edited, or null for a new one. The page re-keys the form when this changes.
  editing: AdminEvent | null;
  onCancelEdit: () => void;
  onSaved: (kind: 'created' | 'updated') => void;
};

type Errors = { date?: string; details?: string; place?: string; title?: string };

// The limits of the API (EventRequestValidator).
const EVENT_TITLE_MAX = 300;
const EVENT_PLACE_MAX = 300;
const tooLong = (max: number) => messages.admin.form.maxLength.replace('{max}', String(max));

// The «إضافة» panel of design/AdmEvents.dc.html: type (event or news), title, date, place and details. The visibility box is the API's `isActive` (the frame has no way to keep
// a draft). The description of an event being edited is read from GET /admin/events/{id} (the list has none).
export function EventForm({ editing, onCancelEdit, onSaved }: EventFormProps) {
  const [details, setDetails] = useState('');
  const [isLoadingDetails, setLoadingDetails] = useState(editing !== null);
  const [hasLoadFailed, setLoadFailed] = useState(false);
  const [kind, setKind] = useState<'Event' | 'News'>(editing?.kind ?? 'Event');
  const [title, setTitle] = useState(editing?.title ?? '');
  const [date, setDate] = useState(editing ? toDateInputValue(editing.startsAt) : '');
  const [place, setPlace] = useState(editing?.location ?? '');
  const [isVisible, setVisible] = useState(editing?.isActive ?? true);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  const editingId = editing?.id;

  useEffect(() => {
    if (editingId === undefined) return;

    let isActive = true;

    getAdminEvent(editingId)
      .then((event: AdminEventDetails) => {
        if (!isActive) return;
        setDetails(event.description);
        setLoadingDetails(false);
      })
      .catch(() => {
        if (!isActive) return;
        setLoadFailed(true);
        setLoadingDetails(false);
      });

    return () => {
      isActive = false;
    };
  }, [editingId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formElement = event.currentTarget;
    const next: Errors = {};

    if (!title.trim()) next.title = copy.errors.title;
    else if (title.trim().length > EVENT_TITLE_MAX) next.title = tooLong(EVENT_TITLE_MAX);
    if (place.trim().length > EVENT_PLACE_MAX) next.place = tooLong(EVENT_PLACE_MAX);
    if (!details.trim()) next.details = copy.errors.details;
    if (!date) next.date = copy.errors.date;
    if (details.length > EVENT_DETAILS_MAX) next.details = copy.errors.detailsTooLong;

    setErrors(next);
    setFormError(null);

    if (Object.keys(next).length > 0) {
      focusFirstInvalid(formElement);

      return;
    }

    setSubmitting(true);

    try {
      const form = buildEventForm(
        { date, details, isVisible, kind, place, title },
        editing ?? undefined,
      );

      if (editing) await updateAdminEvent(editing.id, form);
      else await createAdminEvent(form);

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
      {formError || hasLoadFailed ? (
        <p className={styles.error} role="alert">
          {formError ?? copy.loadFailed}
        </p>
      ) : null}
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field label={copy.fields.type}>
            <Select
              value={kind}
              onChange={(event) => setKind(event.target.value === 'News' ? 'News' : 'Event')}
            >
              <option value="Event">{copy.typeOptions.event}</option>
              <option value="News">{copy.typeOptions.news}</option>
            </Select>
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={errors.title} id={TITLE_FIELD_ID} label={copy.fields.title} required>
            <Input value={title} onChange={(event) => setTitle(event.target.value)} />
          </Field>
        </div>
        <Field error={errors.date} label={copy.fields.date} required>
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Field error={errors.place} label={copy.fields.place}>
          <Input value={place} onChange={(event) => setPlace(event.target.value)} />
        </Field>
        <div className={styles.full}>
          <Field error={errors.details} label={copy.fields.details} required>
            <Textarea
              disabled={isLoadingDetails}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
            />
          </Field>
        </div>
        <label className={`${styles.checkRow} ${styles.full}`}>
          <input
            checked={isVisible}
            className={styles.checkbox}
            type="checkbox"
            onChange={(event) => setVisible(event.target.checked)}
          />
          {copy.fields.visible}
        </label>
      </div>
      <div className={styles.formActions}>
        <button
          className={styles.addButton}
          disabled={isSubmitting || isLoadingDetails || hasLoadFailed}
          type="submit"
        >
          <SaveIcon isBusy={isSubmitting} />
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
