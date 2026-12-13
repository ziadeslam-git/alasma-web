import type { Metadata } from 'next';

import messages from '@/i18n/messages/ar.json';
import { AuthCard, ConfirmEmailChangeView } from '@/modules/auth-screens';

export const metadata: Metadata = {
  title: messages.seo.confirmEmailChangeTitle,
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
};

export default function ConfirmEmailChangePage() {
  return (
    <AuthCard>
      <ConfirmEmailChangeView />
    </AuthCard>
  );
}
