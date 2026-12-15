'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage } from '@/shared/lib/api/admin';
import { formatDate } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';

import { useBookRequest } from '../hooks/use-book-request';
import { buildChangeRows } from '../lib/change-rows';
import { buildEditedChanges, initialDraft, type ChangesDraft } from '../lib/edited-changes';
import styles from './book-requests.module.css';
import { ChangesTable } from './changes-table';
import { BookRequestStatusChip } from './status-chip';

const copy = messages.admin.bookRequestsPage;

export type BookRequestDrawerProps = {
  canDecide: boolean;
  onApprove: (id: number, title: string, changes?: Record<string, unknown>) => void;
  onClose: () => void;
  onReject: (id: number, title: string) => void;
  reloadCount: number;
  requestId: number;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// One request: who sent it and when, the cover of a new book, every changed field beside the book value now, the
// rejection reason, and approve / reject while it is pending.
export function BookRequestDrawer({
  canDecide,
  onApprove,
  onClose,
  onReject,
  reloadCount,
  requestId,
}: BookRequestDrawerProps) {
  const [retryCount, setRetryCount] = useState(0);
  // null = not editing. While set, the owner changes the requested values before approving.
  const [draft, setDraft] = useState<ChangesDraft | null>(null);
  const [invalidKeys, setInvalidKeys] = useState<string[]>([]);
  const { data, error, isLoading } = useBookRequest(requestId, reloadCount + retryCount);
  const request = data?.request;
  const rows = data ? buildChangeRows(data.changes, data.book) : [];

  function stopEditing() {
    setDraft(null);
    setInvalidKeys([]);
  }

  // The owner's typed values go with the approval only when something really changed (POST .../approve `changes`).
  function approve() {
    if (!request) return;

    const edited = draft === null ? null : buildEditedChanges(data?.changes, draft);

    if (edited?.kind === 'invalid') {
      setInvalidKeys(edited.keys);

      return;
    }

    setInvalidKeys([]);
    onApprove(request.id, request.title, edited?.kind === 'edited' ? edited.changes : undefined);
  }

  return (
    <Drawer
      closeLabel={copy.details.close}
      open
      title={copy.details.title}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {isLoading ? (
        <p className={styles.panelNote} role="status">
          {copy.details.loading}
        </p>
      ) : null}
      {error ? (
        <div className={styles.panelNote} role="alert">
          <p>{getAdminErrorMessage(error.messageKey)}</p>
          <Button variant="outline" onClick={() => setRetryCount((count) => count + 1)}>
            {messages.admin.table.retry}
          </Button>
        </div>
      ) : null}
      {data && request ? (
        <div className={styles.details}>
          <div className={styles.chips}>
            <BookRequestStatusChip status={request.status} />
          </div>
          <dl className={styles.stats}>
            <Row label={copy.columns.book} value={request.title} />
            <Row label={copy.details.kind} value={copy.kind[request.kind]} />
            <Row label={copy.columns.publisher} value={request.publisherName} />
            <Row label={copy.columns.staff} value={request.staffName} />
            <Row label={copy.columns.date} value={formatDate(request.createdAt)} />
            {request.decidedAt ? (
              <Row label={copy.details.decidedAt} value={formatDate(request.decidedAt)} />
            ) : null}
          </dl>
          {request.kind !== 'Create' && data.book === null ? (
            <p className={styles.panelNote}>{copy.details.bookGone}</p>
          ) : null}
          {data.coverImageUrl ? (
            // The cover was uploaded with the request and is not a catalog image yet: a plain img, no optimizer.
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={copy.details.cover} className={styles.cover} src={data.coverImageUrl} />
          ) : null}
          <section aria-labelledby="book-request-changes">
            <h3 className={styles.sectionTitle} id="book-request-changes">
              {copy.details.changes}
            </h3>
            {rows.length === 0 ? (
              <p className={styles.panelNote}>{copy.details.noChanges}</p>
            ) : (
              <ChangesTable
                changes={data.changes}
                draft={draft}
                invalidKeys={invalidKeys}
                kind={request.kind}
                rows={rows}
                onDraftChange={(key, text) => setDraft((now) => ({ ...now, [key]: text }))}
              />
            )}
          </section>
          {request.reason ? (
            <section aria-labelledby="book-request-reason">
              <h3 className={styles.sectionTitle} id="book-request-reason">
                {copy.details.reason}
              </h3>
              <p className={styles.text}>{request.reason}</p>
            </section>
          ) : null}
          {canDecide && request.status === 'Pending' ? (
            <section aria-label={copy.details.decide} className={styles.moves}>
              <p className={styles.hint}>
                {draft !== null
                  ? copy.details.editedNote
                  : request.kind === 'Create'
                    ? copy.details.createNote
                    : copy.details.applyNote}
              </p>
              {invalidKeys.length > 0 ? (
                <p className={styles.error} role="alert">
                  {copy.details.invalidNumber}
                </p>
              ) : null}
              <div className={styles.moveButtons}>
                <Button onClick={approve}>{copy.approve}</Button>
                {draft === null ? (
                  <Button variant="outline" onClick={() => setDraft(initialDraft(data.changes))}>
                    {copy.details.editBefore}
                  </Button>
                ) : (
                  <Button variant="outline" onClick={stopEditing}>
                    {copy.details.cancelEdit}
                  </Button>
                )}
                <Button variant="outline" onClick={() => onReject(request.id, request.title)}>
                  {copy.reject}
                </Button>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}
