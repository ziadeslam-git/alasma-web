'use client';

import { useCallback, useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import { getAdminAuthor, type AdminAuthorDetails } from '../api/authors-api';
import { AuthorForm } from './author-form';
import styles from './taxonomy.module.css';
import { TaxonomySubNav } from './taxonomy-sub-nav';

const copy = messages.admin.taxonomy;

type Loaded = { author: AdminAuthorDetails | null; error: 'failed' | 'missing' | null; id: number };

function isValidId(id: number): boolean {
  return Number.isInteger(id) && id > 0;
}

function useAuthor(id: number) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    if (!isValidId(id)) return;

    getAdminAuthor(id)
      .then((author) => {
        if (isActive) setLoaded({ author, error: null, id });
      })
      .catch((cause: unknown) => {
        if (!isActive) return;

        const isMissing = mapApiError(cause).kind === 'not_found';

        setLoaded({ author: null, error: isMissing ? 'missing' : 'failed', id });
      });

    return () => {
      isActive = false;
    };
  }, [id, attempt]);

  // A malformed id is answered without a request.
  const current: Loaded | null = isValidId(id)
    ? loaded?.id === id
      ? loaded
      : null
    : { author: null, error: 'missing', id };

  return {
    author: current?.author ?? null,
    error: current?.error ?? null,
    isLoading: current === null,
    replace: useCallback(
      (author: AdminAuthorDetails) => setLoaded({ author, error: null, id }),
      [id],
    ),
    retry: () => {
      setLoaded(null);
      setAttempt((count) => count + 1);
    },
  };
}

function CreateAuthor() {
  const { show } = useToast();
  // A new key mounts a fresh form: every field, the picked photo and the unsaved-changes state start empty again.
  const [formKey, setFormKey] = useState(0);

  return (
    <section className={styles.page}>
      <TaxonomySubNav current="authorPage" />
      <AuthorForm
        key={formKey}
        onPhotoChanged={() => undefined}
        onSaved={() => {
          show(copy.authors.createdNext, {
            closeLabel: messages.admin.toastClose,
            kind: 'success',
          });
          setFormKey((count) => count + 1);
          window.scrollTo({ top: 0 });
        }}
      />
    </section>
  );
}

// /admin/authors/new: the permission is checked before anything is requested (Authors.Manage).
export function AuthorCreatePage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.authorsManage}>
      <CreateAuthor />
    </RequirePermission>
  );
}

function EditAuthor({ id }: { id: number }) {
  const { show } = useToast();
  const state = useAuthor(id);
  const isMissing = state.error === 'missing';

  return (
    <section className={styles.page}>
      <TaxonomySubNav current="authorPage" />
      {state.isLoading ? (
        <div aria-busy="true" className={styles.state} role="status">
          <span className={styles.srOnly}>{copy.loading}</span>
          <Skeleton shape="block" size="lg" />
        </div>
      ) : null}
      {state.error ? (
        <div className={styles.state}>
          <EmptyState
            action={
              isMissing ? undefined : (
                <Button onClick={state.retry} variant="outline">
                  {copy.retry}
                </Button>
              )
            }
            description={isMissing ? copy.notFoundDescription : copy.errorDescription}
            icon="x"
            title={isMissing ? copy.notFoundTitle : copy.errorTitle}
            variant="error"
          />
        </div>
      ) : null}
      {state.author ? (
        <AuthorForm
          key={state.author.id}
          author={state.author}
          onPhotoChanged={state.replace}
          onSaved={(saved) => {
            show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            state.replace(saved);
          }}
        />
      ) : null}
    </section>
  );
}

// /admin/authors/{id}: Authors.Manage.
export function AuthorEditPage({ id }: { id: string }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.authorsManage}>
      <EditAuthor id={Number(id)} />
    </RequirePermission>
  );
}
