import messages from '@/i18n/messages/ar.json';
import type { IconName } from '@/shared/icons/icon-registry';

import { hasPermission } from '../permissions';
import { NAV_GROUPS, SHEET_GROUPS, type NavGroupId, type SheetItemKey } from './nav-config';
import { isCurrentPath, isLinkable, type NavEntry } from './use-admin-nav';

const text = messages.admin.nav;

export type SheetLine = {
  key: SheetItemKey;
  label: string;
  // null = inert "soon": no built page, a locked flag or a design page without its own screen.
  href: string | null;
  isCurrent: boolean;
};

export type SheetEntry = {
  id: NavGroupId;
  label: string;
  icon: IconName;
  isCurrent: boolean;
  lines: SheetLine[];
};

// The phone sheet the way the design lists it. A line is hidden when the user lacks the permission (the real nav item
// is not visible), a live link when its page is built and unlocked, and inert "soon" otherwise.
export function buildSheetEntries(
  entries: readonly NavEntry[],
  pathname: string,
  permissions: readonly string[],
): SheetEntry[] {
  const visible = new Map(
    entries.flatMap((entry) => entry.items.map((item) => [item.item.labelKey, item] as const)),
  );
  const result: SheetEntry[] = [];

  for (const group of SHEET_GROUPS) {
    const icon = NAV_GROUPS.find((entry) => entry.id === group.id)?.icon ?? 'grid';
    const lines: SheetLine[] = [];

    for (const line of group.items) {
      const page = visible.get(line.page);

      if (!page || (line.permission && !hasPermission(permissions, line.permission))) {
        continue;
      }

      const href = line.soon || !isLinkable(page) ? null : (line.href ?? page.item.href);
      lines.push({ href, isCurrent: false, key: line.key, label: text.sheetItems[line.key] });
    }

    if (lines.length > 0) {
      result.push({ icon, id: group.id, isCurrent: false, label: text.groups[group.id], lines });
    }
  }

  markCurrent(result, pathname);

  return result;
}

// Only one line is current: two lines can share a page, and /admin/books also matches /admin/books/new. The most
// specific target wins, then the first one listed.
function markCurrent(entries: SheetEntry[], pathname: string): void {
  let best: { entry: SheetEntry; line: SheetLine; length: number } | null = null;

  for (const entry of entries) {
    for (const line of entry.lines) {
      if (line.href === null || !isCurrentPath(line.href, pathname)) {
        continue;
      }

      if (!best || line.href.length > best.length) {
        best = { entry, line, length: line.href.length };
      }
    }
  }

  if (best) {
    best.entry.isCurrent = true;
    best.line.isCurrent = true;
  }
}
