'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import type { BookCardItem } from '@/modules/catalog';
import { getApiClient, useAuth } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import { FeatureGate } from '@/shared/ui/soon';

import { HomeBooksShelf } from './home-books-shelf';

const LIMIT = 12;

type Loaded = { books: BookCardItem[]; userId: number };

// «مقترحة لك»: GET /me/recommendations (signed in; the API answers an empty list for a customer with no purchases). It
// is drawn only when there are books, so a visitor, a new customer or a failed call sees the home exactly as before.
export function HomeRecommended() {
  const { status, user } = useAuth();
  const userId = status === 'authenticated' ? (user?.id ?? null) : null;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (userId === null) return undefined;

    let isActive = true;

    getApiClient()
      .GET('/api/v1/me/recommendations', { cache: 'no-store', params: { query: { limit: LIMIT } } })
      .then(({ data }) => isActive && setLoaded({ books: data ?? [], userId }))
      .catch(() => isActive && setLoaded({ books: [], userId }));

    return () => {
      isActive = false;
    };
  }, [userId]);

  // Another account signed in since: its list is not ours to show.
  if (userId === null || loaded?.userId !== userId || loaded.books.length === 0) return null;

  const text = messages.home.recommended;

  return (
    <FeatureGate feature="home-recommendations" label={messages.site.soon} whenSoon="hide">
      <HomeBooksShelf
        emptyDescription=""
        emptyTitle=""
        heading={text.heading}
        headingId="home-recommended-heading"
        result={{ items: loaded.books, status: 'ok' }}
        subtitle={text.subtitle}
        viewAllHref={routes.books}
        viewAllLabel={text.viewAll}
      />
    </FeatureGate>
  );
}
