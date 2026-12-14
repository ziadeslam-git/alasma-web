import {
  createServerClient,
  nextFetch,
  type components,
  type ServerClientOptions,
} from '@/shared/lib/api';

export type BookQuote = components['schemas']['BookQuoteDto'];

const REVALIDATE_SECONDS = 300;
// The tag an admin quote write expires.
const CACHE_TAG = 'quotes';

// GET /books/{slug}/quotes. A failure or a switched-off quotes flag (404) means no section: the book page does not
// depend on it.
export async function getBookQuotes(
  slug: string,
  options: ServerClientOptions = {},
): Promise<readonly BookQuote[]> {
  try {
    const result = await createServerClient(options).GET('/api/v1/books/{slug}/quotes', {
      params: { path: { slug } },
      ...nextFetch({ revalidate: REVALIDATE_SECONDS, tags: [CACHE_TAG] }),
    });

    return result.data ?? [];
  } catch {
    return [];
  }
}
