'use client';

import { useEffect, useState } from 'react';

import { prefersReducedMotion } from '@/shared/lib/dom/prefers-reduced-motion';

import { BrandLoader } from '../brand-loader';

export const SPLASH_DURATION_MS = 2000;
const splashSessionKey = 'alasma-splash-seen';

export function SplashOverlay() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      return undefined;
    }

    if (document.cookie.split('; ').some((cookie) => cookie === `${splashSessionKey}=1`)) {
      return undefined;
    }
    document.cookie = `${splashSessionKey}=1; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;

    const showTimer = window.setTimeout(() => {
      setIsVisible(true);
    }, 0);
    const hideTimer = window.setTimeout(() => setIsVisible(false), SPLASH_DURATION_MS);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div aria-hidden="true">
      <BrandLoader />
    </div>
  );
}
