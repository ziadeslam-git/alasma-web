'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatDate, formatNumber } from '@/shared/lib/format';
import { Drawer } from '@/shared/ui/drawer';

import { getStaffActivity, type StaffActivity } from '../api/publisher-staff-api';
import styles from './users.module.css';

const copy = messages.admin.teamPage.publishers.activity;
const requests = messages.admin.bookRequestsPage;

type Props = { id: number; name: string; onClose: () => void };

// What one staff member sent: the totals and the latest requests.
export function StaffActivityDrawer({ id, name, onClose }: Props) {
  const [data, setData] = useState<StaffActivity | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    getStaffActivity(id)
      .then((next) => isActive && setData(next))
      .catch((cause: unknown) => {
        if (isActive) setError(getAdminErrorMessage(mapApiError(cause).messageKey));
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  return (
    <Drawer
      closeLabel={copy.close}
      open
      title={copy.title.replace('{name}', name)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {error ? <p role="alert">{error}</p> : null}
      {!data && !error ? <p role="status">{copy.loading}</p> : null}
      {data ? (
        <>
          <dl className={styles.activityCounts}>
            {(['Pending', 'Approved', 'Rejected'] as const).map((status) => (
              <div key={status}>
                <dt>{requests.status[status]}</dt>
                <dd>
                  {formatNumber(data.counts[status.toLowerCase() as keyof typeof data.counts])}
                </dd>
              </div>
            ))}
          </dl>
          {data.requests.items.length === 0 ? (
            <p>{copy.empty}</p>
          ) : (
            <ul className={styles.activityList}>
              {data.requests.items.map((item) => (
                <li key={item.id}>
                  <b>{item.title}</b>
                  <span>
                    {requests.kind[item.kind]} · {requests.status[item.status]} ·{' '}
                    {formatDate(item.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </Drawer>
  );
}
