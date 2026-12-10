import { describe, expect, it } from 'vitest';

import { buildEventForm, eventStatusOf, fromDateInputValue, toDateInputValue } from './event-form';

const NOW = Date.parse('2026-10-10T10:00:00Z');

describe('eventStatusOf', () => {
  it('is a draft when the event is switched off, even when it is upcoming', () => {
    expect(eventStatusOf({ isActive: false, startsAt: '2026-12-01T10:00:00Z' }, NOW)).toBe('draft');
  });

  it('is upcoming when it is active and has not started', () => {
    expect(eventStatusOf({ isActive: true, startsAt: '2026-10-25T10:00:00Z' }, NOW)).toBe(
      'upcoming',
    );
  });

  it('is published when it is active and has started', () => {
    expect(eventStatusOf({ isActive: true, startsAt: '2026-10-03T10:00:00Z' }, NOW)).toBe(
      'published',
    );
  });
});

describe('date box values', () => {
  it('reads the Cairo day of an instant, also just after midnight', () => {
    expect(toDateInputValue('2026-10-24T22:30:00Z')).toBe('2026-10-25');
    expect(toDateInputValue('2026-01-20T10:00:00Z')).toBe('2026-01-20');
    expect(toDateInputValue('not a date')).toBe('');
  });

  it('starts the event at noon Cairo time of the chosen day', () => {
    expect(fromDateInputValue('2026-10-25')).toBe('2026-10-25T12:00:00+02:00');
    expect(toDateInputValue(fromDateInputValue('2026-10-25'))).toBe('2026-10-25');
    expect(toDateInputValue(fromDateInputValue('2026-07-01'))).toBe('2026-07-01');
  });
});

describe('buildEventForm', () => {
  const values = {
    date: '2026-10-25',
    details: ' تفاصيل ',
    isVisible: true,
    place: ' المكان ',
    title: ' عنوان ',
  };

  it('sends the trimmed fields as multipart', () => {
    const form = buildEventForm(values);

    expect(form.get('title')).toBe('عنوان');
    expect(form.get('location')).toBe('المكان');
    expect(form.get('description')).toBe('تفاصيل');
    expect(form.get('isActive')).toBe('true');
    expect(form.get('startsAt')).toBe('2026-10-25T12:00:00+02:00');
    expect(form.has('endsAt')).toBe(false);
  });

  it('sends the kind, Event unless it is News', () => {
    expect(buildEventForm(values).get('kind')).toBe('Event');
    expect(buildEventForm({ ...values, kind: 'News' }).get('kind')).toBe('News');
  });

  it('keeps the original start (and its time) when the day is unchanged, and the end', () => {
    const form = buildEventForm(values, {
      endsAt: '2026-10-25T20:00:00Z',
      startsAt: '2026-10-25T16:30:00Z',
    });

    expect(form.get('startsAt')).toBe('2026-10-25T16:30:00Z');
    expect(form.get('endsAt')).toBe('2026-10-25T20:00:00Z');
  });

  it('moves the start to noon of a new day', () => {
    const form = buildEventForm(values, { endsAt: null, startsAt: '2026-10-20T16:30:00Z' });

    expect(form.get('startsAt')).toBe('2026-10-25T12:00:00+02:00');
  });
});
