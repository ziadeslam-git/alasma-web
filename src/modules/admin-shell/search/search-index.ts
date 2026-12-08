import messages from '@/i18n/messages/ar.json';
import type { IconName } from '@/shared/icons/icon-registry';

import { ADMIN_MENU_ROUTE, type SheetItemKey } from '../nav/nav-config';
import type { SheetEntry } from '../nav/sheet-groups';

const copy = messages.admin.search;

export type SearchGroupKey = 'orders' | 'books' | 'customers' | 'authors' | 'pages' | 'settings';

export type SearchRow = {
  key: string;
  title: string;
  sub: string;
  badge: string;
  href: string;
};

export type QuickAction = { label: string; icon: IconName; href: string };

// Code points, because Arabic text may not be written in code.
const char = String.fromCharCode;
const range = (from: number, to: number) => `${char(from)}-${char(to)}`;
const MARKS = new RegExp(`[${range(0x064b, 0x0652)}${char(0x0640)}]`, 'g');
const ALEF_FORMS = new RegExp(`[${char(0x0623, 0x0625, 0x0622)}]`, 'g');
const ARABIC_DIGITS = new RegExp(`[${range(0x0660, 0x0669)}]`, 'g');

// The same Arabic folding as the design's search: no diacritics, one alef, ya and ha forms, Latin digits.
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(MARKS, '')
    .replace(ALEF_FORMS, char(0x0627))
    .replaceAll(char(0x0649), char(0x064a))
    .replaceAll(char(0x0629), char(0x0647))
    .replace(ARABIC_DIGITS, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[ ]{2,}/g, ' ')
    .trim();
}

// The targets the menu really offers this user: a "soon" line or a missing permission has no entry here.
function linkedLines(sheet: readonly SheetEntry[]) {
  return new Map(
    sheet.flatMap((group) =>
      group.lines.flatMap((line) =>
        line.href === null
          ? []
          : [[line.key, { ...line, href: line.href, group: group.label }] as const],
      ),
    ),
  );
}

export function buildPageRows(sheet: readonly SheetEntry[]): SearchRow[] {
  const pages: SearchRow[] = [...linkedLines(sheet).values()].map((line) => ({
    badge: line.group,
    href: line.href,
    key: `page-${line.key}`,
    sub: line.group,
    title: line.label,
  }));
  const menu = messages.admin.shell;

  return [
    ...pages,
    {
      badge: menu.menuPageTitle,
      href: ADMIN_MENU_ROUTE,
      key: 'page-menu',
      sub: menu.menuPageTitle,
      title: menu.allSections,
    },
  ];
}

// Settings that exist today, each reached through the menu line that owns it.
const SETTINGS: readonly { key: keyof typeof copy.settingEntries; line: SheetItemKey }[] = [
  { key: 'freeShipping', line: 'storeSettings' },
  { key: 'pendingTimeout', line: 'storeSettings' },
  { key: 'reservationPeriod', line: 'storeSettings' },
  { key: 'vodafoneCash', line: 'paymentMethods' },
  { key: 'instaPay', line: 'paymentMethods' },
  { key: 'cashOnDelivery', line: 'paymentMethods' },
  { key: 'adminPermissions', line: 'adminPermissions' },
  { key: 'auditLog', line: 'auditLog' },
  { key: 'featureFlags', line: 'devPanel' },
];

export function buildSettingRows(sheet: readonly SheetEntry[]): SearchRow[] {
  const lines = linkedLines(sheet);

  return SETTINGS.flatMap(({ key, line }) => {
    const target = lines.get(line);

    return target
      ? [
          {
            badge: copy.setting,
            href: target.href,
            key: `setting-${key}`,
            sub: target.label,
            title: copy.settingEntries[key],
          },
        ]
      : [];
  });
}

// Every word of the query must appear, as in the design. `keyword` is the group's own word ("page", "setting").
export function matchRows(rows: readonly SearchRow[], query: string, keyword: string): SearchRow[] {
  const words = normalizeSearchText(query).split(' ').filter(Boolean);

  return rows.filter((row) => {
    const haystack = normalizeSearchText(`${row.title} ${row.sub} ${keyword}`);

    return words.every((word) => haystack.includes(word));
  });
}

const QUICK: readonly { key: keyof typeof copy.quick; line: SheetItemKey; icon: IconName }[] = [
  { icon: 'plus', key: 'addBook', line: 'editBook' },
  { icon: 'shield', key: 'paymentReview', line: 'paymentReview' },
  { icon: 'list', key: 'allOrders', line: 'allOrders' },
  { icon: 'package', key: 'inventory', line: 'inventory' },
  { icon: 'tag', key: 'discounts', line: 'discounts' },
  { icon: 'settings', key: 'settings', line: 'storeSettings' },
];

export function buildQuickActions(sheet: readonly SheetEntry[]): QuickAction[] {
  const lines = linkedLines(sheet);

  return QUICK.flatMap(({ icon, key, line }) => {
    const target = lines.get(line);

    return target ? [{ href: target.href, icon, label: copy.quick[key] }] : [];
  });
}
