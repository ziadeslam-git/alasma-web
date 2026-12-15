import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ADMIN_PERMISSIONS, ROLES } from '@/shared/config/admin-permissions';

import { filterNav } from './nav-filter';
import { buildSheetEntries } from './sheet-groups';
import type { NavEntry } from './use-admin-nav';

const entriesFor = (permissions: string[], roles: string[]): NavEntry[] =>
  filterNav({ features: [], permissions, roles }).map((group) => ({
    badge: 0,
    href: null,
    icon: 'grid',
    id: group.id,
    isCurrent: false,
    items: group.items,
    label: group.id,
  }));

describe('buildSheetEntries', () => {
  it('lists the frame groups in order with live links only for built pages', () => {
    const entries = entriesFor([ADMIN_PERMISSIONS.ordersView], [ROLES.superAdmin]);
    const sheet = buildSheetEntries(entries, '/admin/orders', [ADMIN_PERMISSIONS.ordersView]);

    expect(sheet.map((group) => group.id)).toEqual(['orders']);
    expect(sheet[0]?.isCurrent).toBe(true);

    const orders = sheet[0]?.lines.map((line) => [line.key, line.href]);

    expect(orders).toEqual([
      ['allOrders', '/admin/orders'],
      ['orderDetail', '/admin/orders'],
      ['adminView', '/admin/orders'],
      ['paymentReview', '/admin/payments'],
      ['abandonedCarts', null],
      ['printedReports', '/admin/orders/prints'],
    ]);
  });

  it('hides lines and groups the user has no permission for', () => {
    const sheet = buildSheetEntries(entriesFor([ADMIN_PERMISSIONS.ordersView], []), '/admin', [
      ADMIN_PERMISSIONS.ordersView,
    ]);

    expect(sheet.map((group) => group.id)).toEqual(['orders']);
    expect(sheet[0]?.lines.map((line) => line.key)).toContain('printedReports');
  });
});

describe('publishers in the menu', () => {
  it('sit with the authors, in the nav group and in the phone sheet', () => {
    const entries = entriesFor(
      [ADMIN_PERMISSIONS.publishersManage, ADMIN_PERMISSIONS.authorsManage],
      [ROLES.superAdmin],
    );
    const sheet = buildSheetEntries(entries, '/admin/publishers', []);

    expect(entries.map((group) => group.id)).toEqual(['people']);
    expect(sheet[0]?.isCurrent).toBe(true);
    expect(sheet[0]?.lines.map((line) => [line.key, line.href])).toContainEqual([
      'publishers',
      '/admin/publishers',
    ]);
  });
});

describe('design pages that already have a screen', () => {
  const everything = Object.values(ADMIN_PERMISSIONS);
  const sheetFor = (permissions: string[], pathname: string) =>
    buildSheetEntries(entriesFor(permissions, [ROLES.superAdmin]), pathname, permissions);
  const lines = (permissions: string[], pathname = '/admin') =>
    sheetFor(permissions, pathname).flatMap((group) => group.lines);
  const hrefOf = (key: string) => lines(everything).find((line) => line.key === key)?.href;
  const currentKeys = (pathname: string) =>
    lines(everything, pathname)
      .filter((line) => line.isCurrent)
      .map((line) => line.key);

  it.each([
    ['editBook', '/admin/books/new'],
    ['authorPage', '/admin/authors/new'],
    ['paymentMethods', '/admin/settings?tab=Payment'],
    ['orderDetail', '/admin/orders'],
    ['adminView', '/admin/orders'],
  ])('links %s to %s', (key, href) => {
    expect(hrefOf(key)).toBe(href);
  });

  it.each(['abandonedCarts', 'homeSections', 'whereToFind'])('keeps %s inert', (key) => {
    expect(hrefOf(key)).toBeNull();
  });

  it('keeps the order shipping line inert', () => {
    const shipping = lines(everything).find((line) => line.key === 'shipping');

    expect(shipping?.href).toBeNull();
  });

  it.each(['/admin/books/new', '/admin/authors/new'])('has a page.tsx for %s', (route) => {
    expect(existsSync(join(process.cwd(), 'src', 'app', '(admin)', route, 'page.tsx'))).toBe(true);
  });

  it('hides the new book line without Books.Create', () => {
    const keys = lines([ADMIN_PERMISSIONS.booksEdit]).map((line) => line.key);

    expect(keys).toContain('allBooks');
    expect(keys).not.toContain('editBook');
  });

  it.each([
    ['/admin/books', ['allBooks']],
    ['/admin/books/new', ['editBook']],
    ['/admin/books/12', ['allBooks']],
    ['/admin/authors/new', ['authorPage']],
    ['/admin/settings', ['storeSettings']],
  ])('marks one current line on %s', (pathname, keys) => {
    expect(currentKeys(pathname)).toEqual(keys);
  });
});
