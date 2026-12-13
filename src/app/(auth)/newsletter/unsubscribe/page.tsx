import type { Metadata } from 'next';

import messages from '@/i18n/messages/ar.json';
import { AuthCard } from '@/modules/auth-screens';
import { UnsubscribeView } from '@/modules/newsletter';

export const metadata: Metadata = {
  title: messages.newsletterUnsubscribe.title,
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
};

export default function NewsletterUnsubscribePage() {
  return (
    <AuthCard>
      <UnsubscribeView />
    </AuthCard>
  );
}
