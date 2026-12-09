// The value rules of every store setting, the same limits as the API (StoreSettingRules): the screen refuses a bad value
// before sending it, and the API stays the judge. The UI never computes a price: it only checks and normalizes text.

export const SETTING_KEYS = {
  contactInfo: 'Store.ContactInfo',
  couponMaxUsesPerUser: 'Coupon.MaxUsesPerUserDefault',
  customerCancelWindowHours: 'Order.CustomerCancelWindowHours',
  freeShippingThreshold: 'Shipping.FreeThreshold',
  lastCancelableStatus: 'Order.LastCancelableStatus',
  ownerOrderEmails: 'Notifications.OwnerOrderEmails',
  pendingExpiryHours: 'Order.PendingExpiryHours',
  reminderHours: 'Cart.ReminderHours',
  reservationDays: 'Reservation.DurationDays',
  transferNumbers: 'Payment.TransferNumbers',
} as const;

// One PUT carries at most this many items. A longer list is sent in several calls.
export const MAX_SETTINGS_PER_CALL = 8;

export const CANCELABLE_STATUSES = ['PendingPayment', 'PaymentReview', 'Confirmed'] as const;
export const TRANSFER_FIELDS = ['vodafoneCash', 'instaPay'] as const;
export const CONTACT_FIELDS = ['whatsapp', 'phone', 'facebook', 'instagram'] as const;

export const MAX_TRANSFER_LENGTH = 30;
export const MAX_CONTACT_LENGTH = 300;

const MAX_MONEY_DIGITS = 16;

const INTEGER_LIMITS: Record<string, { max: number; min: number }> = {
  [SETTING_KEYS.couponMaxUsesPerUser]: { max: 100, min: 1 },
  [SETTING_KEYS.customerCancelWindowHours]: { max: 168, min: 1 },
  [SETTING_KEYS.pendingExpiryHours]: { max: 720, min: 1 },
  [SETTING_KEYS.reminderHours]: { max: 168, min: 0 },
  [SETTING_KEYS.reservationDays]: { max: 30, min: 1 },
};

const ARABIC_ZERO_CODE = 0x0660;
const ARABIC_DECIMAL_CODE = 0x066b;
const DIGITS_IN_BASE_TEN = 10;
const ARABIC_DIGITS = new RegExp(
  `[${String.fromCharCode(ARABIC_ZERO_CODE)}-${String.fromCharCode(ARABIC_ZERO_CODE + 9)}]`,
  'g',
);
const ARABIC_DECIMAL = String.fromCharCode(ARABIC_DECIMAL_CODE);
const TRANSFER_PATTERN = /^[0-9 +-]*$/;
const MONEY_PATTERN = new RegExp(`^\\d{1,${MAX_MONEY_DIGITS}}(\\.\\d{1,2})?$`);
const INTEGER_PATTERN = /^\d{1,9}$/;

export type SettingKind =
  'boolean' | 'contact' | 'decimal' | 'integer' | 'status' | 'text' | 'transfer';

export const BOOLEAN_VALUES = ['true', 'false'] as const;

export function kindOf(key: string): SettingKind {
  if (key === SETTING_KEYS.freeShippingThreshold) return 'decimal';
  if (key === SETTING_KEYS.lastCancelableStatus) return 'status';
  if (key === SETTING_KEYS.ownerOrderEmails) return 'boolean';
  if (key === SETTING_KEYS.transferNumbers) return 'transfer';
  if (key === SETTING_KEYS.contactInfo) return 'contact';
  if (key in INTEGER_LIMITS) return 'integer';

  // A key this screen does not know: shown as plain text, and only the API judges it.
  return 'text';
}

export function subFieldsOf(key: string): readonly string[] {
  if (key === SETTING_KEYS.transferNumbers) return TRANSFER_FIELDS;
  if (key === SETTING_KEYS.contactInfo) return CONTACT_FIELDS;

  return [];
}

export function limitsOf(key: string): { max: number; min: number } | null {
  return INTEGER_LIMITS[key] ?? null;
}

// Arabic-Indic digits and the Arabic decimal mark are typed as they are read; the API takes Latin digits and a dot.
function normalizeNumberText(text: string): string {
  return text
    .replace(ARABIC_DIGITS, (digit) =>
      String((digit.charCodeAt(0) - ARABIC_ZERO_CODE) % DIGITS_IN_BASE_TEN),
    )
    .replaceAll(ARABIC_DECIMAL, '.')
    .trim();
}

export type IssueCode = 'decimal' | 'integer' | 'maxLength' | 'status' | 'transferChars';

export type SettingIssue = {
  code: IssueCode;
  // The sub-field of a JSON setting the issue belongs to, null for a single value.
  field: string | null;
  max?: number;
  min?: number;
};

export type CheckedValue = { issues: SettingIssue[]; value: string };

export function readSubFields(key: string, raw: string): Record<string, string> {
  const names = subFieldsOf(key);
  const result: Record<string, string> = Object.fromEntries(names.map((name) => [name, '']));

  try {
    const parsed: unknown = JSON.parse(raw);

    if (parsed !== null && typeof parsed === 'object') {
      for (const name of names) {
        const value = (parsed as Record<string, unknown>)[name];

        if (typeof value === 'string') result[name] = value;
      }
    }
  } catch {
    // An unreadable stored value shows empty boxes; saving writes a valid object.
  }

  return result;
}

export function writeSubFields(key: string, values: Record<string, string>): string {
  const names = subFieldsOf(key);

  return JSON.stringify(Object.fromEntries(names.map((name) => [name, values[name] ?? ''])));
}

function checkInteger(key: string, raw: string): CheckedValue {
  const limits = INTEGER_LIMITS[key] as { max: number; min: number };
  const text = normalizeNumberText(raw);
  const issue: SettingIssue = { code: 'integer', field: null, ...limits };

  if (!INTEGER_PATTERN.test(text)) return { issues: [issue], value: raw };

  const number = Number(text);

  return number < limits.min || number > limits.max
    ? { issues: [issue], value: raw }
    : { issues: [], value: String(number) };
}

function checkDecimal(raw: string): CheckedValue {
  const text = normalizeNumberText(raw);

  if (!MONEY_PATTERN.test(text)) {
    return { issues: [{ code: 'decimal', field: null }], value: raw };
  }

  return { issues: [], value: String(Number(text)) };
}

function checkStatus(raw: string): CheckedValue {
  const isKnown = (CANCELABLE_STATUSES as readonly string[]).includes(raw);

  return isKnown
    ? { issues: [], value: raw }
    : { issues: [{ code: 'status', field: null }], value: raw };
}

function checkSubFields(key: string, raw: string): CheckedValue {
  const isTransfer = key === SETTING_KEYS.transferNumbers;
  const maxLength = isTransfer ? MAX_TRANSFER_LENGTH : MAX_CONTACT_LENGTH;
  const values = readSubFields(key, raw);
  const issues: SettingIssue[] = [];
  const cleaned: Record<string, string> = {};

  for (const [field, text] of Object.entries(values)) {
    const value = isTransfer ? normalizeNumberText(text) : text.trim();

    cleaned[field] = value;

    if (isTransfer && !TRANSFER_PATTERN.test(value)) {
      issues.push({ code: 'transferChars', field });
    } else if (value.length > maxLength) {
      issues.push({ code: 'maxLength', field, max: maxLength });
    }
  }

  return { issues, value: writeSubFields(key, cleaned) };
}

// The normalized text to send (an integer without leading zeros, trimmed numbers) and the issues that block the save.
export function checkValue(key: string, raw: string): CheckedValue {
  const kind = kindOf(key);

  if (kind === 'integer') return checkInteger(key, raw);
  if (kind === 'decimal') return checkDecimal(raw);
  if (kind === 'status') return checkStatus(raw);
  if (kind === 'transfer' || kind === 'contact') return checkSubFields(key, raw);

  return { issues: [], value: raw };
}

// A draft is an edit only when it differs from what the server holds once both are normalized: "048" is not an edit of
// "48". A draft with issues always counts as an edit (it stays on screen with its message).
export function isEdited(key: string, draft: string, serverValue: string): boolean {
  const checked = checkValue(key, draft);

  if (checked.issues.length > 0) return true;

  const server = checkValue(key, serverValue);

  return checked.value !== (server.issues.length > 0 ? serverValue : server.value);
}

// Never more than `size` items in one call; the order is kept.
export function splitIntoBatches<Item>(items: readonly Item[], size: number): Item[][] {
  const batches: Item[][] = [];

  for (let start = 0; start < items.length; start += size) {
    batches.push(items.slice(start, start + size));
  }

  return batches;
}
