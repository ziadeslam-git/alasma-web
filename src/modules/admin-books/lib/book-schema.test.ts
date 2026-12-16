import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { bookSchema } from './book-schema';

const rule = (value: string) =>
  bookSchema('create')
    .isbn?.map((check) => check(value))
    .find((error) => error !== null) ?? null;

describe('ISBN length', () => {
  it.each([
    '',
    '123456789',
    '1234567890',
    '123456789012',
    '9780000000002',
    '12345678901234',
    '978-0-00-000000-2',
    '12345678X',
  ])('accepts %s', (value) => expect(rule(value)).toBeNull());

  it.each(['12345678', '123456789012345', 'abc123456789', '12X3456789'])('refuses %s', (value) =>
    expect(rule(value)).toBe(messages.admin.bookForm.isbnInvalid),
  );
});
