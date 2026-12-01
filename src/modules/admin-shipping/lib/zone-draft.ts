import type { AdminShippingZone, BulkZoneItem } from '../api/shipping-api';

// The backend takes 1 to 100 zones in one call, all or nothing.
export const MAX_BULK_ZONES = 100;
// estimatedDays is a uint8 in the contract.
export const MAX_ESTIMATED_DAYS = 255;

// Arabic-Indic digits U+0660..U+0669 and the Arabic decimal separator U+066B (written as escapes: no Arabic text in code).
const ARABIC_ZERO_CODE = 0x0660;
const ARABIC_ZERO = String.fromCharCode(ARABIC_ZERO_CODE);
const ARABIC_NINE = String.fromCharCode(ARABIC_ZERO_CODE + 9);
const ARABIC_DIGIT_PATTERN = new RegExp(`[${ARABIC_ZERO}-${ARABIC_NINE}]`, 'g');
const ARABIC_DECIMAL_SEPARATOR = String.fromCharCode(0x066b);
const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
const DAYS_PATTERN = /^\d+$/;

// What the admin typed for one governorate. Text, so a half-typed number is never lost or rewritten.
export type ZoneDraft = {
  days: string;
  isActive: boolean;
  price: string;
  threshold: string;
};

export type ZoneErrors = { days: boolean; price: boolean; threshold: boolean };

function normalize(text: string): string {
  return text
    .trim()
    .replace(ARABIC_DIGIT_PATTERN, (digit) => String(digit.charCodeAt(0) - ARABIC_ZERO_CODE))
    .replace(ARABIC_DECIMAL_SEPARATOR, '.');
}

// A money amount: 0 or more, at most two decimals. null = not a valid amount.
export function parseMoney(text: string): number | null {
  const value = normalize(text);

  return MONEY_PATTERN.test(value) ? Number(value) : null;
}

// Empty is allowed and means "not set" (undefined); anything else must be a valid amount.
export function parseOptionalMoney(text: string): number | null | undefined {
  if (normalize(text) === '') return undefined;

  return parseMoney(text);
}

export function parseOptionalDays(text: string): number | null | undefined {
  const value = normalize(text);

  if (value === '') return undefined;
  if (!DAYS_PATTERN.test(value)) return null;

  const days = Number(value);

  return days <= MAX_ESTIMATED_DAYS ? days : null;
}

export function toDraft(zone: AdminShippingZone): ZoneDraft {
  return {
    days: zone.estimatedDays === null ? '' : String(zone.estimatedDays),
    isActive: zone.isActive,
    price: String(zone.shippingPrice),
    threshold: zone.freeShippingThreshold === null ? '' : String(zone.freeShippingThreshold),
  };
}

export function validateDraft(draft: ZoneDraft): ZoneErrors {
  return {
    days: parseOptionalDays(draft.days) === null,
    price: parseMoney(draft.price) === null,
    threshold: parseOptionalMoney(draft.threshold) === null,
  };
}

export function hasErrors(errors: ZoneErrors): boolean {
  return errors.days || errors.price || errors.threshold;
}

// True when the draft differs from the zone the server holds. An invalid draft counts as changed: it is the admin's
// pending edit, and it blocks the save until it is fixed.
export function isDraftChanged(draft: ZoneDraft, zone: AdminShippingZone): boolean {
  if (hasErrors(validateDraft(draft))) return true;

  return (
    parseMoney(draft.price) !== zone.shippingPrice ||
    (parseOptionalMoney(draft.threshold) ?? null) !== zone.freeShippingThreshold ||
    (parseOptionalDays(draft.days) ?? null) !== zone.estimatedDays ||
    draft.isActive !== zone.isActive
  );
}

// The request item of one valid draft. Every field is sent (the contract requires all four).
export function toBodyItem(id: number, draft: ZoneDraft): BulkZoneItem | null {
  const price = parseMoney(draft.price);
  const threshold = parseOptionalMoney(draft.threshold);
  const days = parseOptionalDays(draft.days);

  if (price === null || threshold === null || days === null) return null;

  return {
    estimatedDays: days ?? null,
    freeShippingThreshold: threshold ?? null,
    id,
    isActive: draft.isActive,
    shippingPrice: price,
  };
}
