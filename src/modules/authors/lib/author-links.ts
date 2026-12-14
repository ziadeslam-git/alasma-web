// The API keeps an author's links as one string holding a JSON object, one key per network.
export const AUTHOR_NETWORKS = [
  'facebook',
  'instagram',
  'tiktok',
  'snapchat',
  'x',
  'youtube',
  'website',
] as const;

export type AuthorNetwork = (typeof AUTHOR_NETWORKS)[number];
export type AuthorLink = { network: AuthorNetwork; url: string };

// Only http(s) addresses become links; anything else, or a string that is not an object, is left out.
export function parseAuthorLinks(json: string | null): AuthorLink[] {
  if (!json) return [];

  let stored: Record<string, unknown>;

  try {
    stored = Object(JSON.parse(json));
  } catch {
    return [];
  }

  return AUTHOR_NETWORKS.flatMap((network) => {
    const url = stored[network];

    return typeof url === 'string' && /^https?:\/\//i.test(url) ? [{ network, url }] : [];
  });
}
