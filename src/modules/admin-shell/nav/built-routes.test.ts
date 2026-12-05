import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { BUILT_ADMIN_ROUTES, NAV_ITEMS } from './nav-config';

const ADMIN_APP_DIR = join(process.cwd(), 'src', 'app', '(admin)');

describe('BUILT_ADMIN_ROUTES', () => {
  it.each([...BUILT_ADMIN_ROUTES])('has a page.tsx for %s', (route) => {
    expect(existsSync(join(ADMIN_APP_DIR, route, 'page.tsx'))).toBe(true);
  });

  it('lists only routes that are nav items', () => {
    const hrefs = new Set(NAV_ITEMS.map((item) => item.href));

    expect([...BUILT_ADMIN_ROUTES].filter((route) => !hrefs.has(route))).toEqual([]);
  });

  it('leaves out every nav item whose page does not exist yet', () => {
    const missing = NAV_ITEMS.filter(
      (item) => !existsSync(join(ADMIN_APP_DIR, item.href, 'page.tsx')),
    );

    // every page of the menu is built now, so the list is empty; a new nav item without a page must stay out of the set
    expect(missing.filter((item) => BUILT_ADMIN_ROUTES.has(item.href))).toEqual([]);
  });

  it('lists every nav item whose page exists', () => {
    const built = NAV_ITEMS.filter((item) =>
      existsSync(join(ADMIN_APP_DIR, item.href, 'page.tsx')),
    );

    expect(built.filter((item) => !BUILT_ADMIN_ROUTES.has(item.href))).toEqual([]);
  });
});
