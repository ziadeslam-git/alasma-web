// The one map tile server of the stores map. The CSP `img-src` (security-headers.ts) names the same origin, so a new
// tile host is added here and both follow.
export const MAP_TILE_ORIGIN = 'https://tile.openstreetmap.org';
export const MAP_TILE_URL = `${MAP_TILE_ORIGIN}/{z}/{x}/{y}.png`;
