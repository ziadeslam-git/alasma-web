import { describe, expect, it } from 'vitest';

import type { AdminBookDetails } from '../api/admin-book-form-api';
import {
  EMPTY_BOOK_VALUES,
  buildBookFormData,
  changedKeys,
  toAuthorLinks,
  toCategoryLinks,
  toFormValues,
  type BookFormValues,
} from './book-form';

const details: AdminBookDetails = {
  authors: [
    { authorId: 9, displayOrder: 2, name: 'رسام', role: 'Illustrator' },
    { authorId: 7, displayOrder: 0, name: 'مؤلف', role: 'Author' },
    { authorId: 8, displayOrder: 1, name: 'مترجم', role: 'Translator' },
  ],
  categories: [
    { categoryId: 31, isPrimary: false, name: 'ثانوي' },
    { categoryId: 30, isPrimary: true, name: 'رئيسي' },
  ],
  coverImageUrl: null,
  coverImagePublicId: null,
  coverType: 'Paperback',
  createdAt: '2026-10-01T10:00:00Z',
  description: 'وصف',
  discountPercent: 20,
  effectiveDiscountPercent: 20,
  id: 5,
  images: [],
  internalCode: 'AS-0142',
  isDeleted: false,
  isFeatured: false,
  isNew: false,
  isbn: '9780000000002',
  language: 'Arabic',
  lowStockThreshold: 5,
  pageCount: 320,
  price: 150,
  publishYear: 2025,
  publisherId: 3,
  rowVersion: 'AAAAAAAAB9E=',
  slug: 'book-5',
  status: 'Published',
  stockQuantity: 42,
  title: 'ظلال الحكاية',
  updatedAt: null,
};

function filled(over: Partial<BookFormValues> = {}): BookFormValues {
  return {
    ...EMPTY_BOOK_VALUES,
    authorId: '7',
    categoryId: '30',
    internalCode: ' AS-1 ',
    pageCount: '320',
    price: '150.5',
    publishYear: '2025',
    publisherId: '3',
    title: ' عنوان ',
    translatorId: '8',
    ...over,
  };
}

describe('toFormValues', () => {
  it('splits the links into the boxes and the links the frame has no box for', () => {
    const values = toFormValues(details);

    expect(values.authorId).toBe('7');
    expect(values.translatorId).toBe('8');
    expect(values.otherAuthors).toEqual([{ authorId: 9, displayOrder: 2, role: 'Illustrator' }]);
    expect(values.categoryId).toBe('30');
    expect(values.otherCategories).toEqual([{ categoryId: 31, isPrimary: false }]);
    expect(values.pageCount).toBe('320');
    expect(values.initialStock).toBe('42');
  });
});

describe('author and category links', () => {
  it('sends the main author, the translator, then the kept links, numbered in that order', () => {
    expect(toAuthorLinks(toFormValues(details))).toEqual([
      { authorId: 7, displayOrder: 0, role: 'Author' },
      { authorId: 8, displayOrder: 1, role: 'Translator' },
      { authorId: 9, displayOrder: 2, role: 'Illustrator' },
    ]);
  });

  it('never repeats an author the user moved into a box', () => {
    const values = filled({ otherAuthors: [{ authorId: 8, displayOrder: 5, role: 'Editor' }] });

    expect(toAuthorLinks(values).map((link) => link.authorId)).toEqual([7, 8]);
  });

  it('marks the picked section as the only primary one', () => {
    const values = filled({ otherCategories: [{ categoryId: 31, isPrimary: false }] });

    expect(toCategoryLinks(values)).toEqual([
      { categoryId: 30, isPrimary: true },
      { categoryId: 31, isPrimary: false },
    ]);
  });

  it('promotes the first kept section when the box is emptied, so one primary always exists', () => {
    const values = filled({
      categoryId: '',
      otherCategories: [
        { categoryId: 31, isPrimary: false },
        { categoryId: 32, isPrimary: false },
      ],
    });

    expect(toCategoryLinks(values)).toEqual([
      { categoryId: 31, isPrimary: true },
      { categoryId: 32, isPrimary: false },
    ]);
  });
});

describe('buildBookFormData', () => {
  it('creates: nested lists as JSON text, price, discount, stock and status included', () => {
    const cover = new File(['x'], 'cover.png', { type: 'image/png' });
    const form = buildBookFormData({
      cover,
      mode: 'create',
      values: filled({ discountPercent: '10', initialStock: '4', status: 'Published' }),
    });

    expect(form.get('title')).toBe('عنوان');
    expect(form.get('internalCode')).toBe('AS-1');
    expect(form.get('price')).toBe('150.5');
    expect(form.get('discountPercent')).toBe('10');
    expect(form.get('initialStock')).toBe('4');
    expect(form.get('status')).toBe('Published');
    expect(form.get('isbn')).toBeNull();
    expect(form.get('rowVersion')).toBeNull();
    expect(JSON.parse(String(form.get('authors')))).toEqual([
      { authorId: 7, displayOrder: 0, role: 'Author' },
      { authorId: 8, displayOrder: 1, role: 'Translator' },
    ]);
    expect(JSON.parse(String(form.get('categories')))).toEqual([
      { categoryId: 30, isPrimary: true },
    ]);
    expect((form.get('cover') as File).name).toBe('cover.png');
  });

  it('edits: sends the rowVersion and never price, discount, stock or status', () => {
    const form = buildBookFormData({
      cover: null,
      mode: 'edit',
      rowVersion: 'AAAAAAAAB9E=',
      values: toFormValues(details),
    });

    expect(form.get('rowVersion')).toBe('AAAAAAAAB9E=');
    expect(form.get('lowStockThreshold')).toBe('5');
    expect(form.get('isbn')).toBe('9780000000002');

    for (const name of ['price', 'discountPercent', 'initialStock', 'status', 'cover']) {
      expect(form.has(name)).toBe(false);
    }

    expect(JSON.parse(String(form.get('authors')))).toHaveLength(3);
    expect(JSON.parse(String(form.get('categories')))).toHaveLength(2);
  });
});

describe('isbn on submit', () => {
  it('strips dashes and spaces so the API gets the digits only', () => {
    const form = buildBookFormData({
      cover: null,
      mode: 'edit',
      rowVersion: 'AAAAAAAAB9E=',
      values: { ...toFormValues(details), isbn: ' 978-0-00 00000-02 ' },
    });

    expect(form.get('isbn')).toBe('9780000000002');
  });
});

describe('changedKeys', () => {
  it('lists only the boxes whose value differs', () => {
    const server = toFormValues(details);

    expect(changedKeys({ ...server, isbn: '1', title: 'غيره' }, server)).toEqual(['title', 'isbn']);
  });
});
