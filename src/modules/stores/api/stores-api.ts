import {
  createServerClient,
  nextFetch,
  throwIfError,
  type ServerClientOptions,
  type components,
} from '@/shared/lib/api';

export type Store = components['schemas']['StoreDto'];

export const STORES_REVALIDATE_SECONDS = 300;
export const STORES_CACHE_TAG = 'stores';

export type StoresResult =
  | { items: readonly Store[]; status: 'ok' }
  | { items: readonly []; status: 'empty' }
  | { items: readonly []; status: 'error' };

// GET /stores: the visible points of sale in the order the admin set, with the coordinates the map needs (both null
// when unknown). A failure is a state of the page, never a thrown error.
export async function getStores(options: ServerClientOptions = {}): Promise<StoresResult> {
  try {
    const result = await createServerClient(options).GET('/api/v1/stores', {
      ...nextFetch({ revalidate: STORES_REVALIDATE_SECONDS, tags: [STORES_CACHE_TAG] }),
    });
    const items = throwIfError(result);

    return items.length > 0 ? { items, status: 'ok' } : { items: [], status: 'empty' };
  } catch {
    return { items: [], status: 'error' };
  }
}
