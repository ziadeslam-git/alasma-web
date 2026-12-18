import { Suspense } from 'react';

import messages from '@/i18n/messages/ar.json';
import { EmptyState } from '@/shared/ui/empty-state';

import type { StoresResult } from '../api/stores-api';
import { StoresBrowser } from './stores-browser';
import styles from './stores-browser.module.css';

// design/Where.dc.html: the points of sale and the map. The data is the admin's, nothing is invented here.
export function StoresView({ result }: { result: StoresResult }) {
  if (result.status !== 'ok') {
    const isError = result.status === 'error';
    const copy = messages.stores;

    return (
      <div className={styles.wrap}>
        <EmptyState
          description={isError ? copy.errorDescription : copy.emptyDescription}
          icon="pin"
          title={isError ? copy.errorTitle : copy.emptyTitle}
          variant={isError ? 'error' : 'empty'}
        />
      </div>
    );
  }

  return (
    <Suspense>
      <StoresBrowser stores={result.items} />
    </Suspense>
  );
}
