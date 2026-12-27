'use client';

import { ErrorContent } from '@/shared/layout/status-pages';

// A boundary inside the account layout: the header, menu and footer stay, and only the page area shows the error.
export default function AccountError({
  error,
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return <ErrorContent error={error} reset={reset} />;
}
