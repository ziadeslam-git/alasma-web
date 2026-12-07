import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import {
  CatalogView,
  getCatalogData,
  getOutOfRangeHref,
  parseCatalogParams,
  type RawSearchParams,
} from '@/modules/catalog';
import { buildLibraryCatalogMetadata } from '@/modules/seo-site';
import { routes } from '@/shared/config/routes';

type LibraryPageProps = {
  searchParams?: Promise<RawSearchParams>;
};

export async function generateMetadata({ searchParams }: LibraryPageProps = {}): Promise<Metadata> {
  return buildLibraryCatalogMetadata(searchParams ? await searchParams : {});
}

// "مكتبة الأسمى" (/library): the store's catalog limited to the house's own books. No frame exists for it.
export default async function LibraryPage({ searchParams }: LibraryPageProps = {}) {
  const parsed = parseCatalogParams(searchParams ? await searchParams : {});
  // Every book here has the same publisher, so a publisher in the URL is ignored.
  const params = { ...parsed, publisher: undefined };
  const data = await getCatalogData(params, { scope: 'library' });
  const outOfRange = getOutOfRangeHref(data.books, params, routes.library);
  if (outOfRange) redirect(outOfRange);

  return (
    <CatalogView
      basePath={routes.library}
      data={data}
      heading={messages.catalog.library.title}
      hidePublisher
      params={params}
    />
  );
}
