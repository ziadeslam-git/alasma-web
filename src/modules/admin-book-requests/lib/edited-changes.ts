import messages from '@/i18n/messages/ar.json';

const values = messages.admin.bookRequestsPage.values;

// Never edited: concurrency tokens and the uploaded file (same list as the rows the owner sees).
const SKIPPED = new Set(['rowVersion', 'cover', 'coverImagePublicId']);
const DATES = new Set(['discountStartsAt', 'discountEndsAt']);

export type ChangesDraft = Record<string, string>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Only plain text and numbers can be edited as typed. Lists, dates, yes/no and named values (status, kind) keep what
// the staff member sent: the owner rejects the request instead of retyping them.
export function isEditableChange(key: string, value: unknown): boolean {
  if (SKIPPED.has(key) || DATES.has(key)) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'string') return false;

  return !(value in (values.enum as Record<string, string>));
}

export function initialDraft(changes: unknown): ChangesDraft {
  if (!isRecord(changes)) return {};

  return Object.fromEntries(
    Object.entries(changes)
      .filter(([key, value]) => isEditableChange(key, value))
      .map(([key, value]) => [key, String(value)]),
  );
}

export type EditedChanges =
  | { kind: 'invalid'; keys: string[] }
  | { kind: 'unchanged' }
  | { kind: 'edited'; changes: Record<string, unknown> };

// The whole stored body with the owner's typed values put back in their own type (the API takes the same JSON shape as
// the request). A number field that is not a number blocks the approval; no change means nothing extra is sent.
export function buildEditedChanges(changes: unknown, draft: ChangesDraft): EditedChanges {
  if (!isRecord(changes)) return { kind: 'unchanged' };

  const next: Record<string, unknown> = { ...changes };
  const invalid: string[] = [];
  let isChanged = false;

  for (const [key, text] of Object.entries(draft)) {
    const original = changes[key];

    if (typeof original === 'number') {
      const parsed = text.trim() === '' ? Number.NaN : Number(text);

      if (!Number.isFinite(parsed)) invalid.push(key);
      else if (parsed !== original) {
        next[key] = parsed;
        isChanged = true;
      }
    } else if (typeof original === 'string' && text !== original) {
      next[key] = text;
      isChanged = true;
    }
  }

  if (invalid.length > 0) return { keys: invalid, kind: 'invalid' };

  return isChanged ? { changes: next, kind: 'edited' } : { kind: 'unchanged' };
}
