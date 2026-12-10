import { buildFormData } from '@/shared/lib/api/admin';

const CAIRO_DATE = new Intl.DateTimeFormat('en-CA', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Africa/Cairo',
  year: 'numeric',
});

export type EventStatusKey = 'draft' | 'published' | 'upcoming';

// The Cairo calendar day of an instant, as the value of a date box (2026-10-25). '' for an unreadable value.
export function toDateInputValue(iso: string): string {
  const date = new Date(iso);

  return Number.isFinite(date.getTime()) ? CAIRO_DATE.format(date) : '';
}

// A date box has no time: the event starts at noon Cairo time of that day (+02:00; the day is the same in summer time).
export function fromDateInputValue(date: string): string {
  return `${date}T12:00:00+02:00`;
}

// The frame's three chips: a switched-off event is a draft, an active one that has not started is upcoming, and an
// active one that has started is published. The API has no status field; this reads isActive and startsAt.
export function eventStatusOf(
  event: { isActive: boolean; startsAt: string },
  now: number = Date.now(),
): EventStatusKey {
  if (!event.isActive) return 'draft';

  return new Date(event.startsAt).getTime() > now ? 'upcoming' : 'published';
}

export type EventFormValues = {
  date: string;
  details: string;
  isVisible: boolean;
  kind?: 'Event' | 'News';
  place: string;
  title: string;
};

// The multipart body. An edit keeps the original start (and so its time) when the day is unchanged, and keeps the end
// and the image the event already has (the frame has no field for them, and a PUT without them could clear them).
export function buildEventForm(
  values: EventFormValues,
  original?: { endsAt: string | null; startsAt: string },
): FormData {
  const isSameDay = original && toDateInputValue(original.startsAt) === values.date;

  return buildFormData({
    description: values.details.trim(),
    endsAt: original?.endsAt ?? null,
    isActive: values.isVisible,
    kind: values.kind ?? 'Event',
    location: values.place.trim(),
    startsAt: isSameDay ? original.startsAt : fromDateInputValue(values.date),
    title: values.title.trim(),
  });
}
