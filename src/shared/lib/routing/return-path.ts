// The page the visitor is on, as a path with its query string ("/account/orders?page=2"), for the login `?next=`.
// Read from `window.location` at the moment of redirecting (an effect), so the page stays static: `useSearchParams` would
// force a Suspense boundary on the statically rendered cart and checkout pages.
export function currentReturnPath(fallback: string): string {
  const { pathname, search } = window.location;

  return `${pathname || fallback}${search}`;
}
