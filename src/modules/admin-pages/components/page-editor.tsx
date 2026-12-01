'use client';

import { useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { CmsHtml } from '@/modules/pages';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { RichHtmlField } from '@/shared/ui/admin/form';
import { StickySaveBar, UnsavedChangesGuard } from '@/shared/ui/admin/sticky-save-bar';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Field } from '@/shared/ui/field';
import { Input } from '@/shared/ui/input';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import { type AdminPage, getAdminPage, updateAdminPage } from '../api/pages-api';
import { useLoad } from '../hooks/use-load';
import { BODY_MAX, checkTitle, differsFromSent, isBodyTooLong, TITLE_MAX } from '../lib/page-rules';
import styles from './pages.module.css';

const copy = messages.admin.pages;
const tableCopy = messages.admin.table;
const SKELETON_FIELDS = 3;

type Notice = 'changed' | 'same' | null;

type EditorFormProps = {
  onDirtyChange: (isDirty: boolean) => void;
  onSaved: (page: AdminPage) => void;
  page: AdminPage;
};

function EditorForm({ onDirtyChange, onSaved, page }: EditorFormProps) {
  const { show } = useToast();
  const [stored, setStored] = useState({ body: page.body, title: page.title });
  const [title, setTitle] = useState(page.title);
  const [body, setBody] = useState(page.body);
  const [isSaving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [shouldShowErrors, setShouldShowErrors] = useState(false);
  const inFlight = useRef(false);
  const isDirty = title !== stored.title || body !== stored.body;
  const titleProblem = checkTitle(title);
  const hasInvalid = titleProblem !== null || isBodyTooLong(body);

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  function edit(change: () => void) {
    change();
    setNotice(null);
    setBanner(null);
  }

  async function save() {
    if (inFlight.current || !isDirty) return;

    if (hasInvalid) {
      setShouldShowErrors(true);

      return;
    }

    inFlight.current = true;
    setSaving(true);
    setBanner(null);

    const sent = { body, title: title.trim() };

    try {
      const saved = await updateAdminPage(page.key, sent);
      const next = { body: saved.body, title: saved.title };

      // The server's copy replaces the draft: the body is sanitized there and may not be what was typed.
      setStored(next);
      setTitle(next.title);
      setBody(next.body);
      setNotice(differsFromSent(sent, next) ? 'changed' : 'same');
      setShouldShowErrors(false);
      onSaved(saved);
      show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
    } catch (cause) {
      setBanner(`${copy.saveFailed} ${getAdminErrorMessage(mapApiError(cause).messageKey)}`);
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function revert() {
    setTitle(stored.title);
    setBody(stored.body);
    setBanner(null);
    setShouldShowErrors(false);
  }

  const titleError = shouldShowErrors && titleProblem ? copy.titleErrors[titleProblem] : undefined;

  return (
    <div className={styles.form}>
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field error={titleError} label={copy.titleLabel} required>
            <Input
              disabled={isSaving}
              maxLength={TITLE_MAX}
              value={title}
              onChange={(event) => edit(() => setTitle(event.target.value))}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <p className={styles.lbl}>{copy.bodyLabel}</p>
          <RichHtmlField
            isDisabled={isSaving}
            renderPreview={(html) => <CmsHtml body={html} />}
            value={body}
            onChange={(value) => edit(() => setBody(value))}
          />
          {isBodyTooLong(body) ? (
            <p className={styles.error} role="alert">
              {copy.bodyTooLong.replace('{max}', String(BODY_MAX))}
            </p>
          ) : null}
        </div>
      </div>

      <p className={styles.warning} role="note">
        {copy.lastWriteWins}
      </p>

      {notice ? (
        <p
          aria-live="polite"
          className={notice === 'changed' ? styles.noticeChanged : styles.noticeSame}
          role="status"
        >
          {notice === 'changed' ? copy.sanitizedChanged : copy.sanitizedSame}
        </p>
      ) : null}

      {banner ? (
        <p className={styles.blocked} role="alert">
          {banner}
        </p>
      ) : null}

      <StickySaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onRevert={revert}
        onSave={() => void save()}
      />
      <UnsavedChangesGuard isDirty={isDirty} />
    </div>
  );
}

type PageEditorProps = {
  onDirtyChange: (isDirty: boolean) => void;
  onSaved: (page: AdminPage) => void;
  pageKey: string;
};

// Loads one page and shows its form. The caller keys this component by the page key, so a new page starts clean.
export function PageEditor({ onDirtyChange, onSaved, pageKey }: PageEditorProps) {
  const load = useLoad(() => getAdminPage(pageKey));

  if (load.isLoading) {
    return (
      <div aria-label={tableCopy.loadingLabel} aria-busy="true" role="status">
        {Array.from({ length: SKELETON_FIELDS }, (_, index) => (
          <Skeleton key={index} size="lg" />
        ))}
      </div>
    );
  }

  if (load.error || !load.data) {
    return (
      <EmptyState
        action={
          <Button onClick={load.reload} variant="outline">
            {tableCopy.retry}
          </Button>
        }
        description={tableCopy.errorDescription}
        icon="x"
        title={tableCopy.errorTitle}
        variant="error"
      />
    );
  }

  return <EditorForm onDirtyChange={onDirtyChange} onSaved={onSaved} page={load.data} />;
}
