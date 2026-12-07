// Next.js fetch caching options for a Server Component call, in a typed form.
// Usage: client.GET('/api/v1/books/featured', { ...nextFetch({ revalidate: 600, tags: ['books'] }) }).
export type NextFetchOptions = {
  revalidate?: number | false;
  tags?: string[];
};

// openapi-fetch copies unknown options onto the Request it builds, and Next reads `next` from that Request. Do not wrap
// it in `requestInitExt`: openapi-fetch only honours that on the client, so a per-call one never reaches fetch.
export function nextFetch(options: NextFetchOptions): { next: NextFetchOptions } {
  return { next: options };
}
