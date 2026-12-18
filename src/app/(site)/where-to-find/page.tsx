import type { Metadata } from 'next';

import messages from '@/i18n/messages/ar.json';
import { getStores, StoresView } from '@/modules/stores';
import { routes } from '@/shared/config/routes';
import { buildPageMetadata } from '@/shared/seo';

// Public and ISR (5 minutes); the literal equals STORES_REVALIDATE_SECONDS.
export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: messages.stores.meta.title,
  description: messages.stores.meta.description,
  path: routes.whereToFind,
});

export default async function WhereToFindPage() {
  return <StoresView result={await getStores()} />;
}
