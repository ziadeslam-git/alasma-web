import { buildFormData } from '@/shared/lib/api/admin';

import { BANNER_PLACEMENT } from '../api/banners-api';

const CAIRO_DATE = new Intl.DateTimeFormat('en-CA', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Africa/Cairo',
  year: 'numeric',
});

// The Cairo calendar day of an instant, as the value of a date box (2026-10-25). '' for none or an unreadable value.
export function toDateInputValue(iso: string | null): string {
  if (!iso) return '';

  const date = new Date(iso);

  return Number.isFinite(date.getTime()) ? CAIRO_DATE.format(date) : '';
}

// A date box has no time. «من» opens the banner at the start of that Cairo day and «إلى» keeps it through that day
// (22:00 at +02:00 is still the same day in summer time as well). The pair is compared as plain days.
export function fromDateInputValue(date: string, edge: 'end' | 'start'): string {
  return `${date}T${edge === 'start' ? '00:00:00' : '22:00:00'}+02:00`;
}

// The API accepts a link that is an internal path or an https address (the server also checks the domain and answers
// banner_link_invalid). This only stops what can never be valid before a request is sent. '' is allowed (no link).
export function isBannerLinkShape(link: string): boolean {
  const value = link.trim();

  if (value === '') return true;
  if (/\s/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');

  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export type BannerFormValues = {
  buttonText?: string;
  from: string;
  image: File | null;
  isActive: boolean;
  link: string;
  title: string;
  to: string;
};

type Original = { endsAt: string | null; placement: string; startsAt: string | null };

// The multipart body. An edit keeps the stored instant when the day in the box is unchanged, so saving does not move
// a time that was set elsewhere. An emptied date goes as '' so the server clears it (a missing field would keep it).
export function buildBannerForm(values: BannerFormValues, original?: Original): FormData {
  const isStartKept = original && toDateInputValue(original.startsAt) === values.from;
  const isEndKept = original && toDateInputValue(original.endsAt) === values.to;
  const clear = original ? '' : null;

  return buildFormData({
    buttonText: values.buttonText?.trim() || clear,
    endsAt: values.to
      ? isEndKept
        ? original.endsAt
        : fromDateInputValue(values.to, 'end')
      : clear,
    image: values.image,
    isActive: values.isActive,
    linkUrl: values.link.trim() || clear,
    placement: original?.placement ?? BANNER_PLACEMENT,
    startsAt: values.from
      ? isStartKept
        ? original.startsAt
        : fromDateInputValue(values.from, 'start')
      : clear,
    title: values.title.trim(),
  });
}

// The new order after a move of one step: every id of the placement exactly once.
export function moveBannerId(ids: number[], id: number, step: -1 | 1): number[] {
  const index = ids.indexOf(id);
  const target = index + step;

  if (index === -1 || target < 0 || target >= ids.length) return ids;

  const next = [...ids];
  const moved = next[index];
  const other = next[target];

  if (moved === undefined || other === undefined) return ids;

  next[index] = other;
  next[target] = moved;

  return next;
}

// The new order after dragging one banner onto another: it takes the place of the one it was dropped on.
export function moveBannerTo(ids: number[], id: number, targetId: number): number[] {
  const from = ids.indexOf(id);
  const to = ids.indexOf(targetId);

  if (from === -1 || to === -1 || from === to) return ids;

  const next = ids.filter((value) => value !== id);

  next.splice(to, 0, id);

  return next;
}
