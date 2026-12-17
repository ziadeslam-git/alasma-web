'use client';

import { useSyncExternalStore } from 'react';

// True while the media query matches. The server and the first client render say false (desktop), and a browser without
// matchMedia (jsdom) stays false, so a component using it renders its desktop form until the browser answers.
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false,
  );
}
