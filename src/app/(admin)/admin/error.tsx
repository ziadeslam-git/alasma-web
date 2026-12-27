'use client';

import { ErrorContent } from '@/shared/layout/status-pages';

// A boundary inside the admin shell: the sidebar and the header stay, and only the screen area shows the error with a
// retry, so a crash on one screen never takes the whole dashboard away.
export default function AdminError({
  error,
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return <ErrorContent error={error} reset={reset} />;
}
