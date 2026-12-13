import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { buildChangeRows } from './change-rows';

const page = messages.admin.bookRequestsPage;

describe('buildChangeRows', () => {
  it('lists every field the request sent beside the book value, and skips the concurrency token', () => {
    const rows = buildChangeRows(
      { discountPercent: 10, isNew: true, price: 120, rowVersion: 'AAA', wholesale: 'x' },
      { discountPercent: 0, isNew: false, price: 100 },
    );

    expect(rows.map((row) => row.key)).toEqual(['discountPercent', 'isNew', 'price', 'wholesale']);
    expect(rows[1]).toMatchObject({ current: page.values.no, value: page.values.yes });
    expect(rows[2]?.label).toBe(page.fields.price);
    expect(rows[3]).toMatchObject({ current: null, label: 'wholesale', value: 'x' });
  });

  it('shows ids of a request list and names of the book list', () => {
    const [row] = buildChangeRows({ authors: [3, 4] }, { authors: [{ id: 3, name: 'نجيب' }] });

    expect(row).toMatchObject({ current: 'نجيب', value: '3، 4' });
  });

  it('has no rows for a body that is not an object', () => {
    expect(buildChangeRows(null, null)).toEqual([]);
    expect(buildChangeRows([1], null)).toEqual([]);
  });
});
