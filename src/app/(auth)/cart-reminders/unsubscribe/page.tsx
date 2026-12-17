import type { Metadata } from 'next';

import messages from '@/i18n/messages/ar.json';
import { AuthCard } from '@/modules/auth-screens';
import { CartReminderUnsubscribeView } from '@/modules/cart';

export const metadata: Metadata = {
  title: messages.cartReminderUnsubscribe.title,
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
};

export default function CartReminderUnsubscribePage() {
  return (
    <AuthCard>
      <CartReminderUnsubscribeView />
    </AuthCard>
  );
}
