'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatDate, formatMoney } from '@/shared/lib/format';
import {
  openSignedUrl,
  ProtectedDocumentPopupBlockedError,
} from '@/shared/lib/open-protected-document';
import { Button } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';

import { getRequestFile, type RequestStatus } from '../api/requests-api';
import { useRequestDetails } from '../hooks/use-request-details';
import { nextStatuses } from '../lib/transitions';
import { RequestNotes } from './request-notes';
import { RequestReply } from './request-reply';
import styles from './requests.module.css';
import { StatusChip } from './status-chip';

const copy = messages.admin.requestsPage;

// Answers that mean the call was understood and refused: a notice says why. Anything else gets the generic one.
const FILE_MESSAGE_KINDS = new Set(['forbidden', 'not_found', 'business', 'validation']);

export type RequestDetailsDrawerProps = {
  onChanged: () => void;
  onClose: () => void;
  onTransition: (target: { from: RequestStatus; id: number; to: RequestStatus }) => void;
  // Bumped by the page after a change, so the panel reads the request again.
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

// One request: every field the API sends, the manuscript link, the moves its status allows and the internal notes.
// The author's phone and email are only rendered. The signed link is asked for at the click, opened and dropped.
export function RequestDetailsDrawer({
  onChanged,
  onClose,
  onTransition,
  reloadCount,
  requestId,
}: RequestDetailsDrawerProps) {
  const [retryCount, setRetryCount] = useState(0);
  const { data, error, isLoading } = useRequestDetails(requestId, reloadCount + retryCount);
  const [isOpening, setOpening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function openFile() {
    setOpening(true);
    setNotice(null);

    try {
      await openSignedUrl(() => getRequestFile(requestId));
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (cause instanceof ProtectedDocumentPopupBlockedError) setNotice(copy.file.blocked);
      else if (FILE_MESSAGE_KINDS.has(mapped.kind))
        setNotice(getAdminErrorMessage(mapped.messageKey));
      else setNotice(copy.file.error);
    } finally {
      setOpening(false);
    }
  }

  const moves = data ? nextStatuses(data.status) : [];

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
            {copy.details.retry}
          </Button>
        </div>
      ) : null}
      {data ? (
        <div className={styles.details}>
          <div className={styles.chips}>
            <StatusChip status={data.status} />
          </div>
          <dl className={styles.stats}>
            <Row label={copy.details.workTitle} value={data.workTitle} />
            <Row label={copy.details.author} value={data.authorName} />
            <div>
              <dt>{copy.details.phone}</dt>
              <dd className={styles.ltr}>{data.phone}</dd>
            </div>
            <div>
              <dt>{copy.details.email}</dt>
              <dd className={styles.ltr}>{data.email}</dd>
            </div>
            <Row label={copy.details.type} value={data.manuscriptTypeName} />
            <Row label={copy.details.package} value={data.package.title} />
            <Row
              label={copy.details.price}
              value={
                data.package.price === null ? copy.details.noValue : formatMoney(data.package.price)
              }
            />
            <Row label={copy.details.createdAt} value={formatDate(data.createdAt)} />
            <Row
              label={copy.details.updatedAt}
              value={data.updatedAt ? formatDate(data.updatedAt) : copy.details.noValue}
            />
          </dl>
          <section aria-labelledby="request-synopsis">
            <h3 className={styles.sectionTitle} id="request-synopsis">
              {copy.details.synopsis}
            </h3>
            <p className={styles.text}>{data.synopsis}</p>
          </section>
          {data.notes ? (
            <section aria-labelledby="request-author-notes">
              <h3 className={styles.sectionTitle} id="request-author-notes">
                {copy.details.authorNotes}
              </h3>
              <p className={styles.text}>{data.notes}</p>
            </section>
          ) : null}
          <section aria-label={copy.file.open} className={styles.file}>
            {data.hasFile ? (
              <>
                <Button loading={isOpening} onClick={() => void openFile()}>
                  {copy.file.open}
                </Button>
                <small className={styles.hint}>{copy.file.hint}</small>
              </>
            ) : (
              <p className={styles.panelNote}>{copy.file.none}</p>
            )}
            {notice ? (
              <p className={styles.formError} role="alert">
                {notice}
              </p>
            ) : null}
          </section>
          <section aria-label={copy.transition.label} className={styles.moves}>
            <h3 className={styles.sectionTitle}>{copy.transition.label}</h3>
            {moves.length === 0 ? (
              <p className={styles.panelNote}>{copy.transition.none}</p>
            ) : (
              <div className={styles.moveButtons}>
                {moves.map((to) => (
                  <Button
                    key={to}
                    variant={to === 'Rejected' ? 'outline' : 'primary'}
                    onClick={() => onTransition({ from: data.status, id: data.id, to })}
                  >
                    {copy.transition.to[to as keyof typeof copy.transition.to]}
                  </Button>
                ))}
              </div>
            )}
          </section>
          <RequestReply requestId={data.id} />
          <RequestNotes
            key={`${data.id}-${data.updatedAt ?? ''}`}
            initial={data.adminNotes}
            requestId={data.id}
            onSaved={onChanged}
          />
        </div>
      ) : null}
    </Drawer>
  );
}
