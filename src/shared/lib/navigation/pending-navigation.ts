// The navigation that has started and not yet rendered. Written by instrumentation-client and read by NavigationLoader.
let pending: number | null = null;
let lastId = 0;
const listeners = new Set<() => void>();

function setPending(next: number | null) {
  if (next === pending) return;
  pending = next;
  listeners.forEach((listener) => listener());
}

// A query-only change (a catalog filter) keeps the page on screen, so it never covers it.
export function startNavigation(url: string) {
  const target = new URL(url, window.location.href);
  if (target.pathname === window.location.pathname) {
    setPending(null);
    return;
  }
  lastId += 1;
  setPending(lastId);
}

export function endNavigation() {
  setPending(null);
}

export function getPendingNavigation() {
  return pending;
}

export function subscribeToNavigation(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
