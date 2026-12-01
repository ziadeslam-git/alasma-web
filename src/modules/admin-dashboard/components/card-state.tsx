'use client';

import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import type { MappedAdminError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';

import styles from './dashboard.module.css';

const tableCopy = messages.admin.table;
const SKELETON_LINES = 3;

export type CardStateProps = {
  children: ReactNode;
  error: MappedAdminError | null;
  hasData: boolean;
  isLoading: boolean;
  onRetry: () => void;
};

// Every card owns its loading and error state: a failed card shows its own retry and the rest of the page keeps
// working. While a refresh is in flight the card keeps the last numbers and is marked busy.
export function CardState({ children, error, hasData, isLoading, onRetry }: CardStateProps) {
  if (error) {
    return (
      <EmptyState
        action={
          <Button onClick={onRetry} variant="outline">
            {tableCopy.retry}
          </Button>
        }
        description={tableCopy.errorDescription}
        headingLevel={3}
        icon="x"
        title={tableCopy.errorTitle}
        variant="error"
      />
    );
  }

  if (!hasData) {
    return (
      <div
        aria-busy="true"
        aria-label={tableCopy.loadingLabel}
        className={styles.skeletons}
        role="status"
      >
        {Array.from({ length: SKELETON_LINES }, (_, index) => (
          <Skeleton key={index} size="lg" />
        ))}
      </div>
    );
  }

  return (
    <div aria-busy={isLoading} className={isLoading ? styles.busy : undefined}>
      {children}
    </div>
  );
}
