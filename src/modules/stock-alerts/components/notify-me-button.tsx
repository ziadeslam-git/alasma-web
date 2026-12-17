'use client';

import { useRouter } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';
import { useToast } from '@/shared/ui/toast';

import { useStockAlerts } from '../hooks/use-stock-alerts';
import { setStockAlert } from '../state/stock-alerts-store';

export type NotifyMeButtonProps = {
  bookId: number;
  title: string;
  className?: string;
};

// «أبلغني» on an out-of-stock book: a visitor is sent to sign in and comes back to the same page; a signed-in
// customer registers the wish (no order is created) and presses again to cancel it. The whole button is hidden when
// the backend flag Catalog.StockAlerts is off.
export function NotifyMeButton({ bookId, title, className }: NotifyMeButtonProps) {
  const text = messages.stockAlerts;
  const { status } = useAuth();
  const alerts = useStockAlerts();
  const { show } = useToast();
  const router = useRouter();

  const isAsked = status === 'authenticated' && alerts.ids.has(bookId);
  const isPending = alerts.pending.has(bookId);
  // The state is unknown until the ids arrive, so the button waits instead of showing a wrong label.
  const isWaiting =
    status === 'loading' ||
    (status === 'authenticated' && (alerts.status === 'idle' || alerts.status === 'loading'));

  async function toggle() {
    if (status === 'anonymous') {
      const here = `${window.location.pathname}${window.location.search}`;
      router.push(`${routes.login}?next=${encodeURIComponent(here)}`);
      return;
    }
    if (status !== 'authenticated' || isPending) return;
    try {
      await setStockAlert(bookId, !isAsked);
      if (!isAsked)
        show(text.requested.replace('{title}', title), { kind: 'success', closeLabel: text.close });
    } catch (error) {
      const message = error instanceof ApiError ? getApiErrorMessage(error) : text.error;
      show(message, { kind: 'error', closeLabel: text.close });
    }
  }

  return (
    <FeatureGate feature="stock-alerts" label={messages.site.soon} whenSoon="hide">
      <button
        aria-label={(isAsked ? text.cancelLabel : text.requestLabel).replace('{title}', title)}
        aria-pressed={isAsked}
        className={className}
        disabled={isWaiting || isPending}
        onClick={() => void toggle()}
        type="button"
      >
        <Icon name={isAsked ? 'check-c' : 'bell'} size="sm" />
        <span>{isAsked ? text.asked : text.notifyMe}</span>
      </button>
    </FeatureGate>
  );
}
