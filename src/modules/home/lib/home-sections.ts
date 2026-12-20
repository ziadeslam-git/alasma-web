// The sections the admin can order and hide (GET /home-sections). The hero at the top and the footer are fixed.
export const HOME_SECTION_KEYS = [
  'banners',
  'showcase',
  'categories',
  'new_arrivals',
  'editorial',
  'best_sellers',
  'quote_of_day',
  'team_picks',
  'stores',
] as const;

export type HomeSectionKey = (typeof HOME_SECTION_KEYS)[number];

const isKnown = (key: string): key is HomeSectionKey =>
  (HOME_SECTION_KEYS as readonly string[]).includes(key);

// The order the page had before the admin could change it. It is also what shows when the API does not answer.
export function resolveHomeSections(configured: readonly string[] | undefined): HomeSectionKey[] {
  if (!configured) return [...HOME_SECTION_KEYS];

  // A key this build does not know is skipped, and a key repeated by mistake is drawn once.
  return [...new Set(configured.filter(isKnown))];
}
