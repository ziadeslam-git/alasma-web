import { MULTIPART_JSON_FIELDS, buildFormData } from '@/shared/lib/api/admin';
import { parseMoney } from '@/shared/ui/admin/form';

import type { AdminBundleDetails, BundlePricingType } from '../api/bundles-api';

const CAIRO_TIME_ZONE = 'Africa/Cairo';
const MAX_PERCENT = 100;
const MAX_QUANTITY = 99;
const INTEGER_PATTERN = /^\d{1,3}$/;

export type BundleItemValue = { bookId: number; quantity: string; title: string };

export type BundleFormValues = {
  description: string;
  discountPercent: string;
  endsAt: string;
  fixedPrice: string;
  isActive: boolean;
  items: BundleItemValue[];
  pricingType: BundlePricingType;
  startsAt: string;
  title: string;
};

export const EMPTY_BUNDLE_VALUES: BundleFormValues = {
  description: '',
  discountPercent: '',
  endsAt: '',
  fixedPrice: '',
  isActive: true,
  items: [],
  pricingType: 'FixedPrice',
  startsAt: '',
  title: '',
};

// The calendar day of an instant in Cairo (yyyy-mm-dd): the API reads a date alone as a Cairo day.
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

export function bundleToValues(bundle: AdminBundleDetails): BundleFormValues {
  return {
    description: bundle.description ?? '',
    discountPercent: text(bundle.discountPercent),
    endsAt: toCairoDate(bundle.endsAt),
    fixedPrice: text(bundle.fixedPrice),
    isActive: bundle.isActive,
    items: bundle.items.map((item) => ({
      bookId: item.bookId,
      quantity: String(item.quantity),
      title: item.title,
    })),
    pricingType: bundle.pricingType,
    startsAt: toCairoDate(bundle.startsAt),
    title: bundle.title,
  };
}

// A whole number from 1 to 99; null for anything else.
export function parseQuantity(value: string): number | null {
  const clean = value.trim();

  if (!INTEGER_PATTERN.test(clean)) return null;

  const quantity = Number(clean);

  return quantity >= 1 && quantity <= MAX_QUANTITY ? quantity : null;
}

export function hasInvalidQuantity(items: readonly BundleItemValue[]): boolean {
  return items.some((item) => parseQuantity(item.quantity) === null);
}

// Fixed: any amount above 0. Percent: above 0 and up to 100.
export function isInvalidPrice(value: string, type: BundlePricingType): boolean {
  const amount = parseMoney(value);

  if (amount === null || amount === 'invalid' || amount <= 0) return true;

  return type === 'PercentOff' && amount > MAX_PERCENT;
}

export type BundleFormOptions = {
  image: Blob | null;
  isEdit: boolean;
  removeImage: boolean;
};

function amountOf(value: string): number | null {
  const amount = parseMoney(value);

  return amount === 'invalid' ? null : amount;
}

// The multipart body of POST and PUT. `items` goes in as JSON text: [{ bookId, quantity }]. Only the value of the chosen
// pricing type is sent (the other one would be a contradiction). An empty box is not sent (the API reads a missing
// field as "not given"): so a PUT can not clear an end date.
export function buildBundleFormData(
  values: BundleFormValues,
  options: BundleFormOptions,
): FormData {
  const isFixed = values.pricingType === 'FixedPrice';

  return buildFormData(
    {
      description: values.description.trim(),
      discountPercent: isFixed ? null : amountOf(values.discountPercent),
      endsAt: values.endsAt === '' ? undefined : values.endsAt,
      fixedPrice: isFixed ? amountOf(values.fixedPrice) : null,
      image: options.image,
      isActive: values.isActive,
      items: values.items.map((item) => ({
        bookId: item.bookId,
        quantity: parseQuantity(item.quantity) ?? 1,
      })),
      pricingType: values.pricingType,
      removeImage: options.isEdit && options.removeImage ? true : null,
      startsAt: values.startsAt === '' ? null : values.startsAt,
      title: values.title.trim(),
    },
    { jsonFields: MULTIPART_JSON_FIELDS.bundle },
  );
}

// The frame shows a date as day and month ("31 ديسمبر"), in the Cairo day.
export function formatDayMonth(instant: string): string {
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    day: 'numeric',
    month: 'long',
    timeZone: CAIRO_TIME_ZONE,
  }).format(new Date(instant));
}
