import {
  createServerClient,
  nextFetch,
  throwIfError,
  type ServerClientOptions,
  type components,
} from '@/shared/lib/api';

export type NewsBanner = components['schemas']['PublicBannerDto'];

// The same tag as the admin banners, so one save refreshes the news page too.
export const NEWS_BANNERS_CACHE_TAG = 'banners';
const REVALIDATE_SECONDS = 300;

// GET /banners: the banners shown now, in the admin's order. A failure is "no banners", never an error page.
export async function getNewsBanners(options: ServerClientOptions = {}): Promise<NewsBanner[]> {
  try {
    const result = await createServerClient(options).GET('/api/v1/banners', {
      ...nextFetch({ revalidate: REVALIDATE_SECONDS, tags: [NEWS_BANNERS_CACHE_TAG] }),
    });

    return throwIfError(result);
  } catch {
    return [];
  }
}
