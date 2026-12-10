import { parseMoney } from '@/shared/ui/admin/form';

import type {
  AdminCouponDetails,
  CouponBody,
  CouponDiscountType,
  CouponScope,
} from '../api/coupons-api';

const CAIRO_TIME_ZONE = 'Africa/Cairo';
const MAX_PERCENT = 100;
const INTEGER_PATTERN = /^\d{1,9}$/;

export type CouponFormValues = {
  code: string;
  discountType: CouponDiscountType;
  discountValue: string;
  endsAt: string;
  maxDiscountAmount: string;
  maxUsesPerUser: string;
  maxUsesTotal: string;
  minOrderAmount: string;
  scope: CouponScope;
  // The books and sections the coupon is limited to; both empty means every item.
  bookIds: string[];
  categoryIds: string[];
  startsAt: string;
};

export const EMPTY_COUPON_VALUES: CouponFormValues = {
  bookIds: [],
  categoryIds: [],
  code: '',
  discountType: 'Percent',
  discountValue: '',
  endsAt: '',
  maxDiscountAmount: '',
  maxUsesPerUser: '1',
  maxUsesTotal: '',
  minOrderAmount: '',
  scope: 'Store',
  startsAt: '',
};

// The calendar day of an instant in Cairo (yyyy-mm-dd), because the API reads a date alone as a Cairo day: the end of
// the day for `endsAt`, the start of the day for `startsAt`. The browser's own zone must not move the day.
export function toCairoDate(instant: string | null | undefined): string {
  if (!instant) return '';

  const date = new Date(instant);

  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: '2-digit',
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
  }).formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';

  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

function text(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value);
}

export function couponToValues(coupon: AdminCouponDetails): CouponFormValues {
  return {
    bookIds: coupon.bookIds.map(String),
    categoryIds: coupon.categoryIds.map(String),
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: text(coupon.discountValue),
    endsAt: toCairoDate(coupon.endsAt),
    maxDiscountAmount: text(coupon.maxDiscountAmount),
    maxUsesPerUser: text(coupon.maxUsesPerUser),
    maxUsesTotal: text(coupon.maxUsesTotal),
    minOrderAmount: text(coupon.minOrderAmount),
    scope: coupon.scope,
    startsAt: toCairoDate(coupon.startsAt),
  };
}

// A whole number of at least 1; null for an empty box; 'invalid' for anything else.
export function parseCount(value: string): number | null | 'invalid' {
  const clean = value.trim();

  if (clean === '') return null;
  if (!INTEGER_PATTERN.test(clean)) return 'invalid';

  const count = Number(clean);

  return count >= 1 ? count : 'invalid';
}

// 'invalid' text of a number box, for the form rules.
export function isInvalidMoney(value: string): boolean {
  return parseMoney(value) === 'invalid';
}

export function isInvalidCount(value: string): boolean {
  return parseCount(value) === 'invalid';
}

// A percent coupon takes 0 < value <= 100; a fixed one takes any amount above 0.
export function isInvalidDiscountValue(value: string, type: CouponDiscountType): boolean {
  const amount = parseMoney(value);

  if (amount === null || amount === 'invalid') return true;
  if (amount <= 0) return true;

  return type === 'Percent' && amount > MAX_PERCENT;
}

function money(value: string): number | null {
  const amount = parseMoney(value);

  return amount === 'invalid' ? null : amount;
}

function count(value: string): number | null {
  const parsed = parseCount(value);

  return parsed === 'invalid' ? null : parsed;
}

// The whole body of POST and PUT: PUT replaces the optional fields, so every one is always sent (null when empty, an empty
// list when the coupon is not limited to books or sections).
// The dates go as a date alone (the API reads the Cairo day). The percent cap only makes sense for a percent coupon.
export function valuesToBody(values: CouponFormValues): CouponBody {
  return {
    bookIds: values.bookIds.map(Number),
    categoryIds: values.categoryIds.map(Number),
    code: values.code.trim(),
    discountType: values.discountType,
    discountValue: money(values.discountValue) ?? 0,
    endsAt: values.endsAt === '' ? null : values.endsAt,
    maxDiscountAmount: values.discountType === 'Percent' ? money(values.maxDiscountAmount) : null,
    maxUsesPerUser: count(values.maxUsesPerUser),
    maxUsesTotal: count(values.maxUsesTotal),
    minOrderAmount: money(values.minOrderAmount),
    scope: values.scope,
    startsAt: values.startsAt === '' ? null : values.startsAt,
  };
}

// The frame shows the end as day and month ("31 ديسمبر"): the Cairo day, so the browser zone never moves it.
export function formatDayMonth(instant: string): string {
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    day: 'numeric',
    month: 'long',
    timeZone: CAIRO_TIME_ZONE,
  }).format(new Date(instant));
}
