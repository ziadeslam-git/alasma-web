'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import type { AdminBookDetails } from '../api/admin-book-form-api';
import { submitBookDetails, submitNewBook } from '../api/book-request-submit-api';
import { useAdminBook } from '../hooks/use-admin-book';
import { useBookOptions } from '../hooks/use-book-options';
import { useIsBookStaff } from '../hooks/use-is-book-staff';
import listStyles from './admin-books.module.css';
import { BookForm } from './book-form';
import styles from './book-form.module.css';
import { BooksSubNav } from './books-sub-nav';

const copy = messages.admin.bookForm;

function Loading() {
  return (
    <div aria-busy="true" className={styles.state} role="status">
      <span className={listStyles.srOnly}>{copy.loading}</span>
      <Skeleton shape="block" size="lg" />
    </div>
  );
}

function Failure({
  onRetry,
  text,
}: {
  onRetry?: () => void;
  text: { description: string; title: string };
}) {
  return (
    <div className={styles.stateCard}>
      <EmptyState
        action={
          onRetry ? (
            <Button onClick={onRetry} variant="outline">
              {copy.retry}
            </Button>
          ) : undefined
        }
        description={text.description}
        icon="x"
        title={text.title}
        variant="error"
      />
    </div>
  );
}

// The sub-navigation, then the form once the three option lists are here.
function WithOptions({
  children,
}: {
  children: (options: NonNullable<ReturnType<typeof useBookOptions>['options']>) => ReactNode;
}) {
  const state = useBookOptions(useIsBookStaff());

  if (state.isLoading) return <Loading />;

  if (state.error || !state.options) {
    return (
      <Failure
        text={{ description: copy.optionsErrorDescription, title: copy.optionsErrorTitle }}
        onRetry={state.retry}
      />
    );
  }

  return children(state.options);
}

function CreateBook() {
  const router = useRouter();
  const { show } = useToast();
  const isStaffMember = useIsBookStaff();
  // A new key mounts a fresh form after a save: fields, the picked cover and the unsaved-changes state start empty.
  const [formKey, setFormKey] = useState(0);

  async function sendForReview(form: FormData) {
    await submitNewBook(form);
    show(messages.admin.bookStaff.sent, { closeLabel: messages.admin.toastClose, kind: 'success' });
    router.push(`${routes.admin}/book-requests`);
  }

  return (
    <section className={listStyles.page}>
      <BooksSubNav current="edit" />
      <WithOptions>
        {(options) => (
          <BookForm
            key={formKey}
            mode="create"
            send={isStaffMember ? sendForReview : undefined}
            options={options}
            onReload={() => undefined}
            onSaved={() => {
              show(copy.createdNext, { closeLabel: messages.admin.toastClose, kind: 'success' });
              setFormKey((count) => count + 1);
              window.scrollTo({ top: 0 });
            }}
          />
        )}
      </WithOptions>
    </section>
  );
}

// /admin/books/new. The permission is checked before anything is requested: Books.Create.
export function AdminBookCreatePage() {
  return (
    <RequirePermission
      anyOf={[ADMIN_PERMISSIONS.booksCreate, ADMIN_PERMISSIONS.booksSubmitRequests]}
    >
      <CreateBook />
    </RequirePermission>
  );
}

function EditBook({ id }: { id: number }) {
  const { show } = useToast();
  const state = useAdminBook(id);
  const book = state.book;
  const isMissing = state.error?.kind === 'not_found' || !Number.isInteger(id);
  const replace = state.replace;
  const router = useRouter();
  const isStaffMember = useIsBookStaff();

  async function sendForReview(form: FormData) {
    await submitBookDetails(id, form);
    show(messages.admin.bookStaff.sent, { closeLabel: messages.admin.toastClose, kind: 'success' });
    router.push(`${routes.admin}/book-requests`);
  }
  const failure = useMemo(
    () =>
      isMissing
        ? { description: copy.notFoundDescription, title: copy.notFoundTitle }
        : { description: copy.errorDescription, title: copy.errorTitle },
    [isMissing],
  );

  return (
    <section className={listStyles.page}>
      <BooksSubNav current="edit" />
      {state.isLoading ? <Loading /> : null}
      {!state.isLoading && !book ? <Failure text={failure} /> : null}
      {book ? (
        <WithOptions>
          {(options) => (
            <BookForm
              key={book.rowVersion}
              book={book}
              mode="edit"
              send={isStaffMember ? sendForReview : undefined}
              options={options}
              onReload={replace}
              onSaved={(saved: AdminBookDetails) => {
                show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
                replace(saved);
              }}
            />
          )}
        </WithOptions>
      ) : null}
    </section>
  );
}

// /admin/books/{id}. The permission is checked first: Books.Edit.
export function AdminBookEditPage({ id }: { id: string }) {
  return (
    <RequirePermission anyOf={[ADMIN_PERMISSIONS.booksEdit, ADMIN_PERMISSIONS.booksSubmitRequests]}>
      <EditBook id={Number(id)} />
    </RequirePermission>
  );
}
