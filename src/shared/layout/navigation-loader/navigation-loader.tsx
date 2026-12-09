'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';

import messages from '@/i18n/messages/ar.json';
import {
  endNavigation,
  getPendingNavigation,
  subscribeToNavigation,
} from '@/shared/lib/navigation/pending-navigation';

import { BrandLoader } from '../brand-loader';

// A fast page must not flash the screen.
export const NAVIGATION_LOADER_DELAY_MS = 400;
// A navigation that never renders must not leave the page covered.
export const NAVIGATION_LOADER_LIMIT_MS = 15000;

const getServerNavigation = () => null;

export function NavigationLoader() {
  const pathname = usePathname();
  const pending = useSyncExternalStore(
    subscribeToNavigation,
    getPendingNavigation,
    getServerNavigation,
  );
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    endNavigation();
  }, [pathname]);

  useEffect(() => {
    if (pending === null) return undefined;
    const showTimer = window.setTimeout(() => setShown(pending), NAVIGATION_LOADER_DELAY_MS);
    const limitTimer = window.setTimeout(endNavigation, NAVIGATION_LOADER_LIMIT_MS);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(limitTimer);
    };
  }, [pending]);

  if (pending === null || shown !== pending) return null;

  return (
    <div aria-label={messages.site.splash.loading} role="status">
      <BrandLoader isLooping />
    </div>
  );
}
