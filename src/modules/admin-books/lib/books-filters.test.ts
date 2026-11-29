import { describe, expect, it } from 'vitest';

import { currentTab, tabValues, toAdminBooksQuery } from './books-filters';

const state = (values: Record<string, string>) => ({ page: 2, pageSize: 25, values });

describe('books filters', () => {
  it('sends a status by its enum name and never a number', () => {
    expect(toAdminBooksQuery(state({ status: 'OutOfPrint' }))).toEqual({
      page: 2,
      pageSize: 25,
      status: 'OutOfPrint',
    });
  });

  it('maps the low stock tab to lowStock and the deleted tab to includeDeleted', () => {
    expect(toAdminBooksQuery(state({ view: 'lowStock' }))).toEqual({
      lowStock: true,
      page: 2,
      pageSize: 25,
    });
    expect(toAdminBooksQuery(state({ view: 'deleted' }))).toEqual({
      includeDeleted: true,
      page: 2,
      pageSize: 25,
    });
  });

  it('cuts the search to 100 characters', () => {
    expect(toAdminBooksQuery(state({ q: 'a'.repeat(150) })).q).toHaveLength(100);
  });

  it('knows the open tab and the values each tab writes', () => {
    expect(currentTab({})).toBe('all');
    expect(currentTab({ status: 'Draft' })).toBe('Draft');
    expect(currentTab({ view: 'deleted' })).toBe('deleted');
    expect(tabValues('Hidden')).toEqual({ status: 'Hidden', view: null });
    expect(tabValues('lowStock')).toEqual({ status: null, view: 'lowStock' });
    expect(tabValues('all')).toEqual({ status: null, view: null });
  });
});
