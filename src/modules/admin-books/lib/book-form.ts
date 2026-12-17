import { MULTIPART_JSON_FIELDS, buildFormData } from '@/shared/lib/api/admin';

import type { AdminBookDetails } from '../api/admin-book-form-api';

export const BOOK_LANGUAGES = ['Arabic', 'English', 'Other'] as const;
export const BOOK_COVER_TYPES = ['Hardcover', 'Paperback'] as const;
export const AUTHOR_ROLES = { author: 'Author', translator: 'Translator' } as const;

export type AuthorLink = { authorId: number; displayOrder: number; role: string };
export type CategoryLink = { categoryId: number; isPrimary: boolean };

// What the form edits. Text boxes hold text; the API's numbers are parsed when the form is built. `otherAuthors` and
// `otherCategories` are the links the frame has no box for (editors, illustrators, extra sections): PUT replaces the
// whole list, so they travel back unchanged. `coverKey` marks a picked file so the form knows it is dirty.
export type BookFormValues = {
  authorId: string;
  categoryId: string;
  coverKey: string;
  coverType: string;
  description: string;
  discountPercent: string;
  initialStock: string;
  internalCode: string;
  isbn: string;
  language: string;
  lowStockThreshold: string;
  otherAuthors: AuthorLink[];
  otherCategories: CategoryLink[];
  pageCount: string;
  price: string;
  publishYear: string;
  publisherId: string;
  status: string;
  title: string;
  translatorId: string;
};

export const EMPTY_BOOK_VALUES: BookFormValues = {
  authorId: '',
  categoryId: '',
  coverKey: '',
  coverType: BOOK_COVER_TYPES[0],
  description: '',
  discountPercent: '0',
  initialStock: '0',
  internalCode: '',
  isbn: '',
  language: BOOK_LANGUAGES[0],
  lowStockThreshold: '5',
  otherAuthors: [],
  otherCategories: [],
  pageCount: '',
  price: '',
  publishYear: '',
  publisherId: '',
  status: 'Draft',
  title: '',
  translatorId: '',
};

// The API stores an ISBN without dashes or spaces (the API now normalizes it), so the form sends it that way and the duplicate check
// compares like with like.
function compactIsbn(value: string): string | null {
  const digits = value.replace(/[\s-]/g, '');
  return digits === '' ? null : digits;
}

const text = (value: number | string | null | undefined) =>
  value === null || value === undefined ? '' : String(value);

export function toFormValues(book: AdminBookDetails): BookFormValues {
  const authors = [...book.authors].sort((a, b) => a.displayOrder - b.displayOrder);
  const main = authors.find((link) => link.role === AUTHOR_ROLES.author);
  const translator = authors.find((link) => link.role === AUTHOR_ROLES.translator);
  const primary = book.categories.find((link) => link.isPrimary);
  const shown = new Set([main, translator].filter(Boolean));

  return {
    authorId: text(main?.authorId),
    categoryId: text(primary?.categoryId),
    coverKey: '',
    coverType: book.coverType ?? BOOK_COVER_TYPES[0],
    description: book.description ?? '',
    discountPercent: text(book.discountPercent),
    initialStock: text(book.stockQuantity),
    internalCode: book.internalCode,
    isbn: book.isbn ?? '',
    language: book.language ?? BOOK_LANGUAGES[0],
    lowStockThreshold: text(book.lowStockThreshold),
    otherAuthors: authors
      .filter((link) => !shown.has(link))
      .map((link) => ({
        authorId: link.authorId,
        displayOrder: link.displayOrder,
        role: link.role,
      })),
    otherCategories: book.categories
      .filter((link) => link !== primary)
      .map((link) => ({ categoryId: link.categoryId, isPrimary: false })),
    pageCount: text(book.pageCount),
    price: text(book.price),
    publishYear: text(book.publishYear),
    publisherId: text(book.publisherId),
    status: book.status,
    title: book.title,
    translatorId: text(translator?.authorId),
  };
}

// The complete author list the API must get: the main author first, then the translator, then the kept links. The
// order of the array is the display order.
export function toAuthorLinks(values: BookFormValues): AuthorLink[] {
  const named: { authorId: number; role: string }[] = [];

  if (values.authorId !== '')
    named.push({ authorId: Number(values.authorId), role: AUTHOR_ROLES.author });
  if (values.translatorId !== '') {
    named.push({ authorId: Number(values.translatorId), role: AUTHOR_ROLES.translator });
  }

  const kept = values.otherAuthors.filter(
    (link) => !named.some((item) => item.authorId === link.authorId),
  );

  return [...named, ...kept].map((link, index) => ({
    authorId: link.authorId,
    displayOrder: index,
    role: link.role,
  }));
}

// The section picked in the box is the primary one; the kept sections follow (never the same section twice).
export function toCategoryLinks(values: BookFormValues): CategoryLink[] {
  const primary = values.categoryId === '' ? null : Number(values.categoryId);
  const kept = values.otherCategories.filter((link) => link.categoryId !== primary);
  const links = primary === null ? [] : [{ categoryId: primary, isPrimary: true }];

  if (primary === null && kept.length > 0) {
    return kept.map((link, index) => ({ ...link, isPrimary: index === 0 }));
  }

  return [...links, ...kept.map((link) => ({ ...link, isPrimary: false }))];
}

const optionalNumber = (value: string) => (value.trim() === '' ? null : Number(value));

export type BookFormDataInput = {
  cover: Blob | null;
  mode: 'create' | 'edit';
  values: BookFormValues;
  rowVersion?: string;
};

// The multipart body of POST (create) and PUT (edit). Price, discount, stock and status exist only at creation: the
// edit call never carries them. authors and categories always go complete, as JSON text.
export function buildBookFormData({
  cover,
  mode,
  rowVersion,
  values,
}: BookFormDataInput): FormData {
  const fields: Record<string, unknown> = {
    authors: toAuthorLinks(values),
    categories: toCategoryLinks(values),
    coverType: values.coverType,
    description: values.description,
    internalCode: values.internalCode.trim(),
    isbn: compactIsbn(values.isbn),
    language: values.language,
    lowStockThreshold: optionalNumber(values.lowStockThreshold),
    pageCount: optionalNumber(values.pageCount),
    publishYear: optionalNumber(values.publishYear),
    publisherId: optionalNumber(values.publisherId),
    title: values.title.trim(),
    cover,
  };

  if (mode === 'create') {
    fields.price = optionalNumber(values.price);
    fields.discountPercent = optionalNumber(values.discountPercent);
    fields.initialStock = optionalNumber(values.initialStock);
    fields.status = values.status;
  } else {
    fields.rowVersion = rowVersion;
  }

  return buildFormData(fields, { jsonFields: MULTIPART_JSON_FIELDS.book });
}

// Backend code -> the form field it explains.
export const CODE_FIELDS: Record<string, keyof BookFormValues> = {
  books_discount_invalid: 'discountPercent',
  books_internal_code_taken: 'internalCode',
  books_isbn_taken: 'isbn',
  books_price_invalid: 'price',
  books_publisher_unknown: 'publisherId',
  books_title_invalid: 'title',
};

// The fields the edit form owns, for the conflict table: yours against the server's.
export const EDITABLE_KEYS = [
  'title',
  'authorId',
  'translatorId',
  'publisherId',
  'isbn',
  'internalCode',
  'publishYear',
  'coverType',
  'pageCount',
  'language',
  'description',
  'categoryId',
  'lowStockThreshold',
] as const satisfies readonly (keyof BookFormValues)[];

export function changedKeys(yours: BookFormValues, server: BookFormValues) {
  return EDITABLE_KEYS.filter((key) => yours[key] !== server[key]);
}
