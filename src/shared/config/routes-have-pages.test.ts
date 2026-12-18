import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { homeQuoteRoute, routes } from './routes';

const APP = join(process.cwd(), 'src', 'app');

// Route groups such as (site), (account) or (list) are not part of the URL, so a folder in parentheses is looked through.
function hasPage(dir: string, segments: string[]): boolean {
  const [first, ...rest] = segments;
  const entries = readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory());

  if (first === undefined) {
    return (
      existsSync(join(dir, 'page.tsx')) ||
      entries.some((name) => name.startsWith('(') && hasPage(join(dir, name), []))
    );
  }

  return entries.some(
    (name) =>
      (name === first && hasPage(join(dir, name), rest)) ||
      (name.startsWith('(') && hasPage(join(dir, name), segments)),
  );
}

function pageExists(path: string): boolean {
  const segments = path.split(/[?#]/)[0]?.split('/').filter(Boolean) ?? [];

  return hasPage(APP, segments);
}

// A link of the header, the footer or a menu that points at a path with no page does nothing useful: it reloads the
// site's own 404 or the home. This keeps every shared route, and every literal path in the layout, backed by a page.
describe('links point to pages that exist', () => {
  it.each(Object.entries(routes))('routes.%s (%s) has a page', (_name, path) => {
    expect(pageExists(path)).toBe(true);
  });

  it('the quote of the day link goes to the home page, whose section carries the anchor', () => {
    expect(pageExists(homeQuoteRoute)).toBe(true);
    const quote = readFileSync(
      join(process.cwd(), 'src/modules/home/components/home-quote-of-day.tsx'),
      'utf8',
    );
    expect(quote).toContain('HOME_QUOTE_ANCHOR');
  });

  it.each([
    'src/shared/layout/site-header/site-header.tsx',
    'src/shared/layout/site-footer/site-footer.tsx',
  ])('%s has no literal path without a page', (file) => {
    const source = readFileSync(join(process.cwd(), file), 'utf8');
    const literals = [...source.matchAll(/href=["']([^"']+)["']/g)]
      .map((match) => match[1] ?? '')
      .filter((href) => href.startsWith('/'));

    for (const href of literals) expect(pageExists(href), href).toBe(true);
  });
});
