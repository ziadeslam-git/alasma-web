import messages from '@/i18n/messages/ar.json';
import { maxLength, required, type FormSchema, type Rule } from '@/shared/ui/admin/form';

import type { BookFormValues } from './book-form';

const copy = messages.admin.form;
const bookCopy = messages.admin.bookForm;

export const BOOK_LIMITS = {
  descriptionMax: 20000,
  internalCodeMax: 50,
  isbnMax: 20,
  titleMax: 300,
  yearMax: 2100,
  yearMin: 1000,
} as const;

// 9 to 14 characters once spaces and hyphens are removed: digits, with a final X allowed (owner decision 2026-12-16).
const ISBN_COMPACT = /^\d{8,13}[\dXx]$/;
const PRINTABLE_ASCII = /^[\x20-\x7E]+$/;

// A box that may stay empty; when filled it must be a whole number inside [min, max].
function wholeNumber(min: number, max: number): Rule<string> {
  return (value) => {
    if (value.trim() === '') return null;

    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
      return copy.range.replace('{min}', String(min)).replace('{max}', String(max));
    }

    return null;
  };
}

const percent: Rule<string> = (value) => {
  const parsed = Number(value);

  return value.trim() === '' || (/^\d+(\.\d{1,2})?$/.test(value.trim()) && parsed <= 100)
    ? null
    : copy.range.replace('{min}', '0').replace('{max}', '100');
};

const money: Rule<string> = (value) =>
  value.trim() === '' || /^\d+(\.\d{1,2})?$/.test(value.trim()) ? null : copy.moneyInvalid;

const isbn: Rule<string> = (value) => {
  const digits = value.replace(/[\s-]/g, '');

  if (digits === '') return null;

  return ISBN_COMPACT.test(digits) ? null : bookCopy.isbnInvalid;
};

const asciiCode: Rule<string> = (value) =>
  value === '' || PRINTABLE_ASCII.test(value) ? null : bookCopy.internalCodeInvalid;

// The limits of the contract (BookFormMapper / validators). The server stays the judge; these only save a round trip.
export function bookSchema(mode: 'create' | 'edit'): FormSchema<BookFormValues> {
  const base: FormSchema<BookFormValues> = {
    description: [maxLength(BOOK_LIMITS.descriptionMax)],
    internalCode: [required(), maxLength(BOOK_LIMITS.internalCodeMax), asciiCode],
    isbn: [maxLength(BOOK_LIMITS.isbnMax), isbn],
    lowStockThreshold: [wholeNumber(0, Number.MAX_SAFE_INTEGER)],
    pageCount: [wholeNumber(1, 32767)],
    publishYear: [wholeNumber(BOOK_LIMITS.yearMin, BOOK_LIMITS.yearMax)],
    publisherId: [required()],
    title: [required(), maxLength(BOOK_LIMITS.titleMax)],
  };

  if (mode === 'edit') return base;

  return {
    ...base,
    discountPercent: [required(), percent],
    initialStock: [required(), wholeNumber(0, Number.MAX_SAFE_INTEGER)],
    price: [required(), money],
  };
}
