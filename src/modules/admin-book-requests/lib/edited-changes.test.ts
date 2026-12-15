import { describe, expect, it } from 'vitest';

import { buildEditedChanges, initialDraft, isEditableChange } from './edited-changes';

const BODY = { isNew: true, price: 120, rowVersion: 'AAA', status: 'Published', title: 'رحلة' };

describe('edited changes', () => {
  it('edits only plain text and numbers', () => {
    expect(isEditableChange('price', 120)).toBe(true);
    expect(isEditableChange('title', 'رحلة')).toBe(true);
    expect(isEditableChange('status', 'Published')).toBe(false);
    expect(isEditableChange('isNew', true)).toBe(false);
    expect(isEditableChange('rowVersion', 'AAA')).toBe(false);
    expect(isEditableChange('discountStartsAt', '2026-12-01')).toBe(false);
    expect(initialDraft(BODY)).toEqual({ price: '120', title: 'رحلة' });
  });

  it('sends nothing extra when nothing changed', () => {
    expect(buildEditedChanges(BODY, initialDraft(BODY))).toEqual({ kind: 'unchanged' });
  });

  it('puts typed values back in their own type and keeps the rest of the body', () => {
    expect(buildEditedChanges(BODY, { price: '99.5', title: 'رحلة 2' })).toEqual({
      changes: { ...BODY, price: 99.5, title: 'رحلة 2' },
      kind: 'edited',
    });
  });

  it('flags an empty or non-numeric number field', () => {
    expect(buildEditedChanges(BODY, { price: '' })).toEqual({ keys: ['price'], kind: 'invalid' });
    expect(buildEditedChanges(BODY, { price: 'abc' })).toEqual({
      keys: ['price'],
      kind: 'invalid',
    });
  });
});
