const CAIRO_CLOCK = new Intl.DateTimeFormat('en-CA', {
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
  minute: '2-digit',
  month: '2-digit',
  second: '2-digit',
  timeZone: 'Africa/Cairo',
  year: 'numeric',
});
// Summer time first: at the hour that is repeated in autumn both fit, and the earlier one is taken.
const CAIRO_OFFSETS = ['+03:00', '+02:00'] as const;

function cairoClock(date: Date): string {
  const parts = CAIRO_CLOCK.formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';

  return `${pick('year')}-${pick('month')}-${pick('day')}T${pick('hour')}:${pick('minute')}:${pick('second')}`;
}

// The instant of the start or the end of a calendar day in Cairo (yyyy-mm-dd), for the API fields that take an instant:
// a date alone there would be read in the time zone of the server.
export function cairoDayInstant(day: string, edge: 'end' | 'start'): string {
  const clock = `${day}T${edge === 'start' ? '00:00:00' : '23:59:59'}`;
  const offset = CAIRO_OFFSETS.find((item) => cairoClock(new Date(`${clock}${item}`)) === clock);

  // Midnight does not exist on the night summer time begins: the day then starts one hour later.
  return new Date(`${clock}${offset ?? '+02:00'}`).toISOString();
}
