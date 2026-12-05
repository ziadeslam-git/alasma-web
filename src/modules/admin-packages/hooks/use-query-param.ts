'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

// One value kept in the URL (the view tab, the section filter). Everything else in the query string is kept.
export function useQueryParam(key: string): [string | null, (value: string | null) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  function set(value: string | null) {
    const next = new URLSearchParams(params.toString());

    if (value === null || value === '') next.delete(key);
    else next.set(key, value);

    const query = next.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return [params.get(key), set];
}
